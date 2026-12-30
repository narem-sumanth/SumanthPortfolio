import type { ContactResponse } from "@/types";
import { contactRateLimit } from "@/server/http/rate-limit";
import { readJson } from "@/server/http/read-json";
import { ContactValidationError, createContactRequest } from "@/server/services/contact/contact.service";
import { logger } from "@/server/utils/logger";

export async function POST(request: Request) {
  const limited = contactRateLimit(request);
  if (limited) return limited;

  try {
    const { id } = await createContactRequest(await readJson(request));
    return Response.json({ ok: true, id } satisfies ContactResponse, { status: 201 });
  } catch (err) {
    if (err instanceof ContactValidationError) {
      return Response.json({ ok: false, error: err.message }, { status: 400 });
    }
    logger.error({ err }, "Contact submission failed");
    return Response.json(
      { ok: false, error: "Couldn't send your message right now. Please try again." },
      { status: 500 },
    );
  }
}
