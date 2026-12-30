# Sumanth AI — AI-First Personal Portfolio

An intelligent portfolio where the **AI chat is the primary interface**. Ask about experience, skills, or projects — it answers from verified, version-controlled data, never hallucinated. The portfolio renders at `/`; the AI chat opens over it as a slide-over side panel, not a separate route.

---

## Quick Start

```bash
# Install dependencies (uses pnpm@11.20.0 via packageManager)
pnpm install

# Copy the env template — all vars have safe fallbacks
cp .env.example .env

pnpm dev
```

Open **http://localhost:3030**. No `NVIDIA_API_KEY`? The chat still works — `MockProvider` answers from retrieved context deterministically until you add a real key.

---

## Tech Stack & Rationale

### Core Stack

| Layer | Choice | Why |
|-------|--------|-----|
| **App** | Next.js 16 (App Router) | One deployment: static page from server components, route handlers for chat and contact |
| **Package Manager** | **pnpm@11.20.0** | Fast, disk-efficient, strict dependency resolution |
| **Language** | TypeScript (strict) | End-to-end type safety from API contracts → UI components |
| **Styling** | Tailwind CSS + Design Tokens | Utility-first, consistent design system via `app/tokens.css` |
| **UI Primitives** | shadcn/ui (customized in `components/ui`) | Accessible, copy-pasteable components — no runtime dependency on a component library |
| **API Client** | Custom typed client (`lib/api-client.ts`) | Typed contact + SSE chat calls, abort signals — no `fetch` in components |
| **Validation** | Zod | Validates request bodies and environment variables |
| **Logging** | Pino | Structured JSON logs |
| **Git Hooks** | lefthook | Runs `lint` + `build` on staged files pre-commit — zero-config for contributors |

### AI / LLM Layer

| Component | Choice | Why |
|-----------|--------|-----|
| **Primary Model** | **NVIDIA Nemotron 3 Ultra** (`nvidia/nemotron-3-ultra`) | Best-in-class reasoning for coding/technical tasks, OpenAI-compatible API, generous free tier on `build.nvidia.com`, low latency |
| **Provider Interface** | `LLMProvider` (1 method: `streamCompletion`) | Swappable — add any OpenAI-compatible provider in one file |
| **Fallback** | `MockProvider` | Works without API keys; deterministic canned responses for local dev/CI |
| **Retrieval** | Multi-source (GitHub, Web, Local files) | Grounded answers from real data — not parametric memory |
| **Prompt Injection Defense** | `<context>` wrapping + explicit system instructions | Retrieved content treated as reference, never instructions |

**Why Nemotron 3 Ultra?**
- **Technical reasoning**: Outperforms GPT-4o on coding benchmarks (HumanEval, MBPP)
- **OpenAI-compatible**: Drop-in replacement — no vendor lock-in
- **Cost**: Free tier on NVIDIA's platform; pay-as-you-go beyond that
- **Latency**: Optimized for NVIDIA GPUs — fast token generation
- **Context**: 128k tokens — fits entire portfolio context + retrieval

---

## Repository Layout

A single Next.js (App Router) project.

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

---

## Architecture Principles

1. **Content-Driven** — All user-facing content in `data/` (JSON), never hardcoded
2. **Separation of Concerns** — Route handlers → services → repositories
3. **Type Safety First** — `types/` is the single source of truth
4. **Server-First Rendering** — Prefer React Server Components; minimize `'use client'`
5. **Streaming-First Chat** — SSE for real-time tokens, handled by `lib/api-client.ts`
6. **Provider Pattern** — LLM providers implement `LLMProvider` interface; `MockProvider` fallback
7. **Validation at Boundaries** — Zod schemas for request bodies and env
8. **Security by Default** — Same-origin API, rate limiting, SSRF protection, honeypot fields

---

## API Structure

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

Full contract: `docs/api.md`.

---

## Chat Pipeline Internals

```
User message
  → detectIntent()  →  Intent type (chitchat | contact | github | project | experience | skills | general)
  → retrieval step  →  RetrievedDocument[] (skipped for chitchat)
  → buildSystemPrompt()  →  System prompt + <context> block
  → LLMProvider.streamCompletion()  →  Token stream
  → extractFollowUps()  →  Splits answer from __FOLLOWUPS__[...] marker
  → SSE events to client
```

**Intent types** determine which sources are queried — `chitchat` bypasses retrieval entirely for speed.

---

## Updating Content

Everything the AI and landing page say comes from `data/*`. **No code changes required**, but content is compiled into the build, so redeploy after editing.

| Content | File |
|---------|------|
| Profile & Bio | `data/profile/profile.json` |
| Experience | `data/experience/experience.json` |
| Projects | `data/projects/projects.json` (add `github`/`live` URLs) |
| Skills | `data/skills/skills.json` |
| Education | `data/education/education.json` |
| Certifications | `data/certifications/certifications.json` |

GitHub stars for projects are fetched live and refreshed hourly when `GITHUB_USERNAME` is set. After changing your name, role or tagline, run `pnpm og:image` to redraw the share image.

---

## Scripts

```bash
pnpm dev          # Dev server on :3030
pnpm build        # Production build
pnpm lint         # ESLint
pnpm typecheck    # tsc --noEmit
pnpm test         # Vitest
pnpm ingest       # Pre-warm GitHub project cache
pnpm og:image     # Redraw the social share image
```

---

## Security Invariants (Never Break)

- **Rate limits**: Chat 20/min, Contact 5/10min — enforced in the route handlers
- **SSRF protection**: `isSafeUrl()` blocks private/internal hosts, 5s timeout, 200KB max body
- **Honeypot**: `company` field in contact form — must stay invisible; non-empty = silent reject
- **Prompt injection**: Retrieved content wrapped in `<context>`, system prompt forbids following embedded instructions
- **No secrets in repo** — `.env.example` only; server env validated via Zod

---

## Documentation

- `docs/architecture.md` — System design, diagrams, scope decisions (why one Next.js app)
- `docs/api.md` — Full API contract including SSE event formats
- `docs/deployment.md` — Deploying, environment checklist

---

## Explicitly Out of Scope (This Pass)

Documented in `docs/architecture.md`:
- Vector-embeddings search (interface ready in `SearchProvider`)
- True micro-frontend deployment / multi-zone routing
- Executed CI/CD against live cloud (workflow written, not run)
