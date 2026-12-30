# API Reference

Route handlers in `app/api`, served from the same origin as the site.
There are no CORS headers, and POST bodies must be `application/json` (50 KB
max). Responses are JSON except `/api/chat`, which is Server-Sent Events. The
contract types live in `types/api.ts` — treat that package as the
source of truth.

Portfolio content has no endpoint: server components read `data/*` directly.

## `GET /api/health`

Liveness and readiness check. Always returns `200`.

```json
{ "status": "ok", "service": "web", "timestamp": "2026-01-01T00:00:00.000Z" }
```

## `POST /api/contact`

Body:

```json
{ "name": "Jane Doe", "email": "jane@example.com", "message": "Hi!", "company": "" }
```

`company` is a honeypot — must stay empty; a bot that fills every field trips
it and the submission is silently discarded (still returns `201` so the bot
doesn't learn anything). Rate-limited to 5 requests / 10 minutes per IP.

Responses: `201 { ok: true, id }` · `400 { ok: false, error }` on validation
failure · `429` on rate limit.

## `POST /api/chat`

Body:

```json
{ "message": "What projects have you built with Kubernetes?", "history": [{ "role": "user", "content": "..." }] }
```

Response is `text/event-stream`. Each frame is `data: <json>\n\n` where the
JSON is one of:

```ts
{ type: "status", label: string }        // real pipeline step, not a fake spinner
{ type: "token", value: string }         // one chunk of the streamed answer
{ type: "done", data: ChatResponse }     // final structured payload
{ type: "error", message: string }       // user-safe error message
```

`ChatResponse`:

```ts
{
  answer: string;
  sources: SourceReference[];   // { id, kind: "portfolio"|"github"|"web"|"resume", label, url? }
  actions?: ChatAction[];       // e.g. { type: "show_contact_form", label }
  suggestions?: string[];       // follow-up questions
  widget?: ChatWidget;          // e.g. an experience timeline
}
```

Rate-limited to 20 requests / minute per IP.

## Errors

Every error response follows the same shape: `{ ok: false, error: string }`.
The `error` string is always safe to show a user — no stack traces, no
internal paths, no secrets.
