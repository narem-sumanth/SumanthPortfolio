import "server-only";

const MAX_BODY_BYTES = 50 * 1024;

/**
 * Parses a JSON request body, or returns undefined for anything that isn't a
 * reasonably sized `application/json` payload — callers' Zod schemas reject
 * that. Insisting on the content type also stops other sites from posting
 * here with a plain HTML form.
 */
export async function readJson(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.includes("application/json")) return undefined;
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return undefined;
  try {
    const body = await request.text();
    return body.length > MAX_BODY_BYTES ? undefined : JSON.parse(body);
  } catch {
    return undefined;
  }
}
