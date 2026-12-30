import { z } from "zod";
import { chatRateLimit } from "@/server/http/rate-limit";
import { readJson } from "@/server/http/read-json";
import { runChatPipeline, type PipelineEvent } from "@/server/services/chat/chat-pipeline.service";
import { logger } from "@/server/utils/logger";

// Room for a slow model plus the pipeline's one retry.
export const maxDuration = 60;

const HEARTBEAT_MS = 15_000;

const chatRequestSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  // Cap is a defense ceiling — pipeline uses last 6 turns, frontend sends last 12.
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) }))
    .max(100)
    .default([]),
  sources: z.array(z.enum(["portfolio", "google", "github"])).max(3).optional(),
});

export async function POST(request: Request) {
  const limited = chatRateLimit(request);
  if (limited) return limited;

  const parsed = chatRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    const error = parsed.error.issues.some((issue) => issue.path[0] === "message")
      ? "Please provide a message to send."
      : "That message couldn't be sent - please try again.";
    return Response.json({ ok: false, error }, { status: 400 });
  }

  const encoder = new TextEncoder();
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  let closed = false;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const write = (frame: string) => {
        if (!closed) controller.enqueue(encoder.encode(frame));
      };
      const send = (event: PipelineEvent) => write(`data: ${JSON.stringify(event)}\n\n`);
      heartbeat = setInterval(() => write(": ping\n\n"), HEARTBEAT_MS);

      try {
        await runChatPipeline(parsed.data, send);
      } catch (err) {
        logger.error({ err }, "Chat pipeline crashed");
        send({ type: "error", message: "Something interrupted my response. Please try asking again." });
      } finally {
        clearInterval(heartbeat);
        if (!closed) controller.close();
      }
    },
    // The visitor closed the panel or navigated away mid-answer.
    cancel() {
      closed = true;
      clearInterval(heartbeat);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      // nginx (the k8s ingress) buffers proxied responses unless told not to.
      "X-Accel-Buffering": "no",
    },
  });
}
