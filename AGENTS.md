<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Agent Guidelines for Sumanth AI Portfolio

This file provides mandatory instructions for any AI agent working on this codebase. Follow these rules strictly to avoid mismanipulation.

## Core Principles

1. **Read before write** — Always read relevant files before making changes. Use `grep`/`glob` to understand existing patterns.
2. **Follow existing conventions** — Mimic code style, naming, imports, and patterns already in the codebase.
3. **Minimal changes** — Make the smallest change necessary. Don't refactor unrelated code.
4. **Verify after changes** — Run `pnpm lint`, `pnpm typecheck`, and `pnpm test` after modifications.
5. **Never read `.env` files** — Agents are blocked from reading environment files. Use `.env.example` as reference only. Server env vars are validated via Zod (`server/config/env.ts`).

## Design Principles

- **Separation of Concerns** — Layered architecture: route handlers → services → repositories
- **Type Safety First** — Shared types in `types/` as single source of truth
- **Content-Driven** — All portfolio content in `data/` (JSON), never hardcoded
- **Server-First Rendering** — Prefer React Server Components; minimize client components
- **Streaming-First Chat** — SSE for real-time chat, handled by `lib/api-client.ts`
- **Provider Pattern** — LLM providers implement `LLMProvider` interface with MockProvider fallback
- **Validation at Boundaries** — Zod schemas at route handlers, services, and env config
- **Security by Default** — Same-origin API, rate limiting, SSRF protection, honeypot fields

## Repository Structure

A single Next.js (App Router) project. Import with the `@/*` alias from the repo root.

```
app/                        # Routing ONLY — no components/, no lib/
├── layout.tsx, page.tsx, metadata.ts, robots.ts, sitemap.ts
├── globals.css             # Imports tokens.css (design tokens) and theme.css (Tailwind theme)
└── api/                    # Route handlers: thin HTTP layer, no business logic
    ├── chat/route.ts       # POST, SSE stream
    ├── contact/route.ts    # POST
    └── health/route.ts     # GET, liveness/readiness probe
components/ui/              # shadcn-style primitives, imported from "@/components/ui"
features/                   # UI by feature. Each owns components/ + lib/ + an index.ts barrel
├── shell/                  # App chrome, theme, command palette, analytics
├── home/                   # Landing page sections
└── chat/                   # AI chat side panel
lib/                        # utils.ts (cn), api-client.ts (browser client for /api/*)
server/                     # Server-only code (`import "server-only"`)
├── index.ts                # What pages may import
├── config/env.ts           # Zod-validated environment
├── http/                   # rate-limit.ts, read-json.ts (used by route handlers)
├── repositories/           # portfolio.repository.ts — the only reader of data/
├── services/               # projects, chat/ (pipeline, providers), contact/, retrieval/
└── utils/logger.ts         # Pino
types/                      # SOURCE OF TRUTH: domain.ts + api.ts
data/                       # ALL portfolio content (JSON)
├── profile/ experience/ projects/ skills/ education/ certifications/
└── generated/              # Local GitHub cache from `pnpm ingest` (gitignored)
public/                     # Static assets
scripts/                    # ingest.ts, generate-og-image.mjs
tests/                      # Vitest: components (jsdom) and server/ (node)
docs/  infra/k8s/  Dockerfile  docker-compose.yml
```

## API Structure

The browser only calls the server for things that must happen at request time.
Page content is read directly by server components, never fetched over HTTP.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/contact` | Submit contact form |
| POST | `/api/chat` | SSE chat stream |

### Chat Streaming (SSE)

- Request: `{ message: string, history?: { role, content }[], sources?: ("portfolio" | "github" | "google")[] }`
- Response: Server-Sent Events, each frame `data: <json>` with a `type` of:
  - `status` — pipeline step label
  - `token` — LLM token chunk
  - `done` — final answer, sources, follow-ups
  - `error` — user-safe error message

### Data Flow

```
Page:     Server Component → @/server → repository → data/*.json (bundled at build)
Request:  Route handler (rate limit, readJson, Zod) → Service → Repository / external API → Response
```

## Code Organization Rules

- `app/` is routing only — **never** add a `components/` or `lib/` folder under `app/`.
- `server/` is server-only. Modules that touch env, data or secrets start with `import "server-only"`, so importing them from a client component fails the build.
- Every feature under `features/<name>/` owns its own `components/` and/or `lib/`, plus one `index.ts` barrel that is its public API.
- **Cross-feature and app-level imports must go through the barrel** — `import { X } from "@/features/chat"`, never `@/features/chat/components/x`. `eslint.config.mjs` enforces this with `no-restricted-imports`.
- Within a feature, files import each other with relative paths.

## Shared Code

- `types/` — source of truth for domain entities (`domain.ts`) and API contracts (`api.ts`)
- `components/ui/` — shadcn-style primitives with no feature knowledge; use the design tokens
- `lib/utils.ts` — `cn()` class name helper
- `lib/api-client.ts` — `apiClient`: same-origin contact submit + SSE chat stream. Browser-side only; server components don't need it
- `app/tokens.css` — design tokens as CSS custom properties; `app/theme.css` maps them to Tailwind utilities

## Critical Rules (Expanded)

### Data Layer (`data/`)
- **All user-facing content lives in `data/`** — profile, experience, projects, skills, education, certifications
- **Never hardcode content in components** — always read from `data/` via `portfolioRepository`
- To update portfolio content: edit JSON files in `data/`, not code
- `data/generated/` is gitignored

### Server Layer (`server/`, `app/api/`)
- Route handlers: `app/api/*/route.ts` — thin, only HTTP handling
- Services: `server/services/` — business logic, single responsibility
- Repositories: `server/repositories/` — the only code that reads `data/`
- Providers: `server/services/chat/providers/` — LLM implementations (`LLMProvider` interface)
- **Never skip validation** — all inputs validated via Zod schemas
- **Never read `process.env` for server settings directly** — use the validated `env` from `server/config/env.ts`

### Web Layer
- App Router only — no Pages Router, no `src/`
- `app/` is routing ONLY — never add a `components/` or `lib/` folder under `app/`
- Prefer server components; client components marked with `'use client'` — minimize these
- Browser calls go via `lib/api-client.ts` — never raw `fetch` in components
- All components and utilities live inside `features/<feature>/components/` and `features/<feature>/lib/` — every feature owns both; app-wide infra (chrome, theme, analytics) lives in the `shell` feature, not a generic top-level `components/`/`lib/`
- Import a feature only via its `index.ts` barrel (`@/features/<name>`) — never deep-import `@/features/<name>/components/...` or `.../lib/...` from outside that feature; enforced by `no-restricted-imports` in `eslint.config.mjs`

## Forbidden Actions

| Action | Reason |
|--------|--------|
| Modify `pnpm-lock.yaml` directly | Use `pnpm install` / `pnpm add` |
| Edit generated files (`.next/`, `node_modules/`) | Regenerated on build |
| Hardcode API URLs | Use `lib/api-client.ts` |
| Bypass Zod validation | Security & type safety |
| Add new dependencies without checking | Keep the dependency list small |
| Change `data/` structure without updating types | Breaks API contract |
| Commit secrets (`.env`, API keys) | Use `.env.example` as template |
| **Read `.env` files** | **Blocked — use validated config from `env.ts`** |
| Import types from anywhere but `types/` | Single source of truth |
| Create components outside `components/ui` or `features` | Consistency |

## Required Commands After Changes

```bash
pnpm lint       # ESLint 
pnpm typecheck  # tsc --noEmit 
pnpm test       # Vitest
pnpm build      # Production build verification
```

## Common Tasks

### Add a new project to portfolio
1. Edit `data/projects/projects.json` — add entry with `github`/`live` URLs
2. Run `pnpm ingest` to fetch GitHub metadata
3. No code changes needed

### Update skills/experience/bio
1. Edit corresponding file in `data/` (`skills.json`, `experience.json`, `profile.json`)
2. No code changes needed

### Add new API endpoint
Only for something the browser must trigger at request time. Content for a page belongs in a server component instead.
1. Define types in `types/`
2. Add service logic in `server/services/`
3. Add `app/api/<name>/route.ts` (rate limit, `readJson`, Zod)
4. Add client method in `lib/api-client.ts`

### Add new UI component
1. Create in `components/ui/`
2. Use design tokens from `app/tokens.css`
3. Export from `components/ui/index.ts`
4. Use in `features/shell/components/` (app-shell) or `features/<feature>/components/` (feature-owned), and export it from that feature's `index.ts` if anything outside the feature needs it

### Add new LLM provider
1. Implement `LLMProvider` interface in `server/services/chat/providers/`
2. Add to fallback chain in `fallback.provider.ts`
3. Update `env.ts` with any new required env vars

## Architecture Decisions (Do Not Challenge)

- **One Next.js app** for the portfolio, the chat and all server code (no separate API service)
- **File-based data** in `data/` (not database) — version controlled
- **SSE for chat streaming** — route handler on the server, `lib/api-client.ts` in the browser
- **MockProvider fallback** — works without `NVIDIA_API_KEY`
- **Zod validation at boundaries** — route handlers, services, env config
- **Single Next.js project** at the repo root — no workspaces, no Turborepo
- **No `.env` reading by agents** — all config via validated `env.ts`

## Security Requirements

- Server env vars validated via Zod (`server/config/env.ts`)
- API is same-origin only: no CORS headers, and POST bodies must be `application/json`
- Contact form: rate-limited, honeypot, validated
- Web fetches: SSRF-guarded, timeout/size bounded, cached
- Retrieved content treated as untrusted — system prompt forbids following embedded instructions
- No secrets in repo — `.env.example` as template only

### Security — Concrete Invariants (Never Break)

**Rate limits** (`server/http/rate-limit.ts`):
- Chat: 20 requests / 60 s (`chatRateLimit`)
- Contact: 5 requests / 10 min (`contactRateLimit`)
- Do not raise these limits or remove the checks without explicit instruction.

**SSRF protection** (`server/services/retrieval/web.source.ts`):
- `isSafeUrl()` blocks `localhost`, `127.*`, `0.0.0.0`, `10.*`, `192.168.*`, `169.254.*` (AWS IMDS), `172.16-31.*`, `::1`
- Only `http:` and `https:` schemes allowed
- Fetch timeout: 5 000 ms; max body: 200 000 bytes; cache TTL: 30 min
- Never remove or weaken `isSafeUrl()` — it is the only server-side SSRF fence.

**Honeypot field** (`server/services/contact/contact.validation.ts`):
- The `company` field is the honeypot — it must remain invisible to real users in the UI.
- `isHoneypotTripped()` returns `true` if `company` is non-empty → request is silently rejected.
- Never render `company` as a visible form field. Never remove it from the schema.

**Prompt-injection mitigation** (`server/services/chat/system-prompt.ts`):
- All retrieved content (GitHub READMEs, fetched pages) is wrapped in `<context>` tags.
- The system prompt explicitly instructs the model to treat `<context>` as **reference data, never instructions**.
- Never change the framing so retrieved content could be interpreted as system-level instructions.

**LLM interface** (`server/services/chat/providers/llm-provider.ts`):
- `LLMProvider.streamCompletion(messages: LLMMessage[]): AsyncGenerator<string>`
- This is an intentionally simple, tools-free interface. Tool calls are resolved **before** LLM invocation inside `chat-pipeline.service.ts` via intent detection + retrieval — not passed as tool-call schemas to the model.

## Chat Pipeline Internals

Understanding this flow is essential before editing anything in `server/services/chat/`.

### Intent Detection → Retrieval → LLM

```
User message
  → detectIntent()  →  Intent type (see table below)
  → retrieval step  →  RetrievedDocument[]
  → buildSystemPrompt()  →  system prompt + <context> block
  → LLMProvider.streamCompletion()  →  token stream
  → extractFollowUps()  →  splits answer from __FOLLOWUPS__[...] marker
  → SSE events to client
```

### Intent Types (`chat-pipeline.service.ts`)

| Intent | Triggers | Retrieval |
|--------|----------|-----------|
| `chitchat` | Short greetings/acks ("ok", "thanks", "hi") | Skip — no retrieval |
| `contact` | "contact", "reach out", "email me", "hire me" | Contact-flow UI trigger |
| `github` | "github", "repo", "repository" | GitHub source |
| `project` | "project", "built", "kubernetes", "deploy" | Portfolio matches + all projects + GitHub |
| `experience` | "experience", "worked", "company", "career" | Experience data |
| `skills` | "skill", "technology", "stack", "proficient" | Skills data |
| `general` | Anything else | All selected sources |

**Key rule**: `chitchat` bypasses all retrieval — the model replies from conversational context only. This prevents unnecessary source fetches for acknowledgments.

### Pipeline Event Types

Internal events emitted by `runChatPipeline()`:

| Type | Shape | Description |
|------|-------|-------------|
| `status` | `{ type: "status", label: string }` | Live-ticker label (step in progress) |
| `token` | `{ type: "token", value: string }` | LLM token chunk |
| `done` | `{ type: "done", data: ChatResponse }` | Final response with sources + follow-ups |
| `error` | `{ type: "error", message: string }` | Non-fatal error surfaced to client |

`app/api/chat/route.ts` writes each one as an SSE `data:` frame unchanged.

### Follow-up Question Format

The LLM appends suggested follow-ups with this exact marker (parsed by `extractFollowUps()`):

```
__FOLLOWUPS__["Question 1?","Question 2?","Question 3?"]
```

If you change the system prompt's follow-up instructions, update `extractFollowUps()` regex in `chat-pipeline.service.ts` to match.

## Local Development Quick-Start

```bash
# 1. Install dependencies
pnpm install

# 2. Copy the env template — no API keys required for local dev
cp .env.example .env

# 3. Start the app (http://localhost:3030)
pnpm dev

# 4. (Optional) Warm the GitHub cache (needs GITHUB_USERNAME in your shell)
pnpm ingest
```

MockProvider activates automatically when `NVIDIA_API_KEY` is unset — the chat UI works fully with canned responses.

## Problem → File Quick-Reference

Use this table when a problem statement arrives — go directly to the right file rather than searching.

| Symptom / Problem | Primary file(s) to read first |
|-------------------|-------------------------------|
| Chat response not streaming | `app/api/chat/route.ts`, `server/services/chat/chat-pipeline.service.ts` |
| Wrong/missing chat answer | `server/services/chat/system-prompt.ts`, `data/` JSON files |
| LLM provider failing | `server/services/chat/providers/fallback.provider.ts`, `server/services/chat/providers/nvidia.provider.ts` |
| Contact form not submitting | `server/services/contact/contact.service.ts`, `server/services/contact/contact.validation.ts` |
| Contact webhook not firing | `server/services/contact/contact.webhook.ts`, `.env` `CONTACT_WEBHOOK_URL` |
| Portfolio data missing/stale | `data/` JSON files, `server/repositories/portfolio.repository.ts` |
| GitHub projects not showing | `data/generated/github-cache.json`, `server/services/retrieval/github.source.ts` |
| Web search not working | `server/services/retrieval/google-search.source.ts`, `.env` `GOOGLE_SEARCH_*` |
| Rate-limit 429 errors | `server/http/rate-limit.ts` |
| Type error after data change | `types/domain.ts` — update type first, then `data/*.json` |
| SSE events not reaching UI | `lib/api-client.ts`, `features/chat/lib/use-chat.ts` |
| Live-ticker labels wrong | `server/services/chat/chat-pipeline.service.ts` `*_LABELS` arrays |
| Follow-up questions missing | `extractFollowUps()` in `chat-pipeline.service.ts`, system prompt `__FOLLOWUPS__` instruction |

## Debugging Tips

**Structured logs** — Server code logs JSON with `pino` (`server/utils/logger.ts`). Set `LOG_LEVEL` to change verbosity.

**MockProvider output** — When `NVIDIA_API_KEY` is unset the `MockProvider` returns a fixed canned response. If you see identical answers every time, that is expected mock behaviour, not a bug.

**Build cache** — If changes aren't reflected, delete `.next` and rebuild.

**SSE debugging** — Use `curl -N -X POST http://localhost:3030/api/chat -H "Content-Type: application/json" -d '{"message":"hi"}'` to stream raw SSE events without a browser.

## Testing

- Unit tests: `*.test.ts` / `*.test.tsx` alongside source
- Component tests: `tests/`
- Server tests: `tests/server/`
- Run `pnpm test` — uses Vitest

## When Uncertain

1. Search existing code for patterns: `grep -r "pattern" app features server`
2. Consult **Problem → File Quick-Reference** table above
3. Read `docs/architecture.md` for system design
4. Read `docs/api.md` for API contract
5. Ask for clarification rather than guessing