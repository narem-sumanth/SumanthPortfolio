import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/contact/route";

let nextIp = 1;

/** Each call comes from a fresh address unless one is given, so tests don't share a rate limit. */
function post(body: unknown, { ip = `10.0.0.${nextIp++}`, contentType = "application/json" } = {}) {
  return POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "Content-Type": contentType, "x-forwarded-for": ip },
      body: JSON.stringify(body),
    }),
  );
}

const valid = { name: "Jane Doe", email: "jane@example.com", message: "I'd love to connect." };

describe("POST /api/contact", () => {
  it("rejects an invalid email", async () => {
    const res = await post({ ...valid, email: "not-an-email" });
    expect(res.status).toBe(400);
    expect((await res.json()).ok).toBe(false);
  });

  it("accepts a valid submission", async () => {
    const res = await post(valid);
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.id).toBeTruthy();
  });

  it("silently accepts (but discards) honeypot-tripped submissions", async () => {
    const res = await post({ ...valid, company: "filled-by-bot" });
    expect(res.status).toBe(201);
  });

  it("rejects bodies that aren't sent as JSON or are too large", async () => {
    expect((await post(valid, { contentType: "text/plain" })).status).toBe(400);
    expect((await post({ ...valid, padding: "x".repeat(60_000) })).status).toBe(400);
  });

  it("limits each address to 5 submissions", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await post(valid, { ip: "203.0.113.7" })).status);
    expect(statuses).toEqual([201, 201, 201, 201, 201, 429]);
    expect((await post(valid, { ip: "203.0.113.8" })).status).toBe(201);
  });
});
