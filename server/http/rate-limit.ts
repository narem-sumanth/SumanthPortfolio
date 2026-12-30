import "server-only";

interface RateLimitOptions {
  windowMs: number;
  limit: number;
  message: string;
}

/** Past this many tracked clients, expired windows are swept so the map can't grow forever. */
const SWEEP_THRESHOLD = 1000;

/** The hosting proxy (Vercel, nginx) sets x-forwarded-for; Next fills it from the socket otherwise. */
function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

/**
 * Fixed-window limiter, per client IP. Returns a 429 response when the client
 * is over the limit, otherwise null. Counts live in this process's memory, so
 * each server instance enforces the limit separately.
 */
function createRateLimit({ windowMs, limit, message }: RateLimitOptions) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  return function check(request: Request): Response | null {
    const now = Date.now();
    if (windows.size > SWEEP_THRESHOLD) {
      for (const [ip, entry] of windows) if (entry.resetAt <= now) windows.delete(ip);
    }

    const ip = clientIp(request);
    let entry = windows.get(ip);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      windows.set(ip, entry);
    }
    entry.count += 1;
    if (entry.count <= limit) return null;

    const retryAfter = String(Math.ceil((entry.resetAt - now) / 1000));
    return Response.json({ ok: false, error: message }, { status: 429, headers: { "Retry-After": retryAfter } });
  };
}

export const chatRateLimit = createRateLimit({
  windowMs: 60_000,
  limit: 20,
  message: "You're sending messages too quickly. Please slow down.",
});

export const contactRateLimit = createRateLimit({
  windowMs: 10 * 60_000,
  limit: 5,
  message: "Too many contact submissions. Please try again later.",
});
