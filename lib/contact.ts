import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { env } from "./env";
import { logger } from "./logger";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(120),
  email: z.string().trim().email("Enter a valid email address").max(200),
  message: z.string().trim().min(5, "Message is too short").max(4000),
  company: z.string().max(200).optional().default(""),
});

type ContactInput = z.infer<typeof contactSchema>;

/** Honeypot: a real visitor never sees or fills this field. */
function isHoneypotTripped(input: ContactInput): boolean {
  return input.company.trim().length > 0;
}

/**
 * Notification hop after a contact submission is accepted. Never hard-codes
 * a destination — CONTACT_WEBHOOK_URL is the only configuration surface, and
 * an unset value degrades to a structured log instead of failing the request.
 */
async function dispatchContactWebhook(submission: ContactInput & { id: string }): Promise<void> {
  if (!env.CONTACT_WEBHOOK_URL) {
    logger.info({ contactId: submission.id }, "CONTACT_WEBHOOK_URL not set — contact submission logged only");
    return;
  }

  try {
    await fetch(env.CONTACT_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: submission.id,
        name: submission.name,
        email: submission.email,
        message: submission.message,
        source: "portfolio-chat",
      }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    logger.error({ err, contactId: submission.id }, "Contact webhook dispatch failed");
  }
}

export class ContactValidationError extends Error {}

/** Single implementation shared by the chat inline form and the landing page contact section. */
export async function createContactRequest(payload: unknown): Promise<{ id: string }> {
  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) {
    throw new ContactValidationError(parsed.error.issues[0]?.message ?? "Invalid submission");
  }

  const input: ContactInput = parsed.data;
  if (isHoneypotTripped(input)) {
    // Pretend success to the caller (a bot) without actually notifying anyone.
    logger.warn("Contact honeypot tripped — submission discarded silently");
    return { id: randomUUID() };
  }

  const id = randomUUID();
  await dispatchContactWebhook({ ...input, id });
  logger.info({ contactId: id }, "Contact request received");
  return { id };
}
