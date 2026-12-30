import { describe, expect, it } from "vitest";
import type { ChatStreamEvent } from "@/types";
import { POST } from "@/app/api/chat/route";

function post(body: unknown) {
  return POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
}

describe("POST /api/chat", () => {
  it("rejects an empty message", async () => {
    const res = await post({ message: " " });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe("Please provide a message to send.");
  });

  it("streams status and token events, then closes on done", async () => {
    const res = await post({ message: "What is Vizlyra?" });
    expect(res.headers.get("content-type")).toBe("text/event-stream");

    const events = (await res.text())
      .split("\n\n")
      .filter((frame) => frame.startsWith("data: "))
      .map((frame) => JSON.parse(frame.slice(6)) as ChatStreamEvent);
    expect(events[0]?.type).toBe("status");
    expect(events.some((event) => event.type === "token")).toBe(true);
    const last = events.at(-1);
    expect(last?.type === "done" && last.data.sources.some((source) => source.label === "Vizlyra")).toBe(true);
  });
});
