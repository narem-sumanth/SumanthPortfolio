import type { HealthResponse } from "@/types";

// Answer per request — a prerendered "ok" would say nothing about this process.
export const dynamic = "force-dynamic";

/** Liveness and readiness probe. */
export function GET() {
  return Response.json({ status: "ok", service: "web", timestamp: new Date().toISOString() } satisfies HealthResponse);
}
