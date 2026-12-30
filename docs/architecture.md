# Architecture

## Product shape

This is not a portfolio with a chatbot bolted on, nor a chatbot with a
portfolio bolted on — the two are one surface. `/` renders the portfolio
(profile, experience, skills, projects, certifications, education) server-side
from the same data the chat pipeline reads. The AI chat is not a
separate route or mode; it's a slide-over side panel (`ChatPanelProvider` /
`ChatSidePanel`) that opens over the portfolio from the "Ask AI" button or the
floating action button, and collapses back without a navigation. A legacy
`/portfolio` route existed briefly during the migration off a two-route
chat/portfolio mode-switcher; it has been removed now that the portfolio is
the only route.

```mermaid
flowchart TD
    Browser -->|/| Page[Static page — server components]
    Page --> Data[data/*.json, bundled at build]
    Browser -->|POST /api/contact| Contact[Route handler → webhook]
    Browser -->|POST /api/chat, SSE| Chat[Route handler]
    Chat --> Pipeline[AI pipeline: intent → tools → grounding]
    Pipeline --> Local[LocalFileSource — data/*]
    Pipeline --> GitHub[GithubSource — GitHub API, cached]
    Pipeline --> WebSrc[WebSource — live project URL, on demand]
    Pipeline --> LLM[LLMProvider]
    LLM --> Nvidia[NvidiaProvider — NVIDIA Nemotron]
    LLM --> Mock[MockProvider — no key configured]
```

## Why one Next.js app instead of three micro-frontends

The original design brief called for `web-shell` + `chat-web` + `portfolio-web`
as three separately deployable Next.js apps stitched together with multi-zone
routing. For a single-owner personal portfolio, that adds real operational
cost (three build pipelines, three deploy targets, cross-zone navigation
quirks) for a benefit — independent team ownership and deployment — that
doesn't apply here. Instead, the app is one Next.js project with internal
module boundaries that mirror the intended separation:

- `app/` — routing only: root layout, the portfolio page, route handlers, robots/sitemap.
  Nothing else lives here — no `components/`, no `lib/`.
- `features/<name>/` — every concern the app has, each in its own module
  with its own `components/` and/or `lib/` and one `index.ts` barrel as its
  public API: `shell` (chrome, theme, command palette, analytics — app-wide
  infra, not a route), `home` (the landing page sections), `chat` (the AI chat side panel: fab, panel shell,
  message list, input, streaming hook, local persistence).
- Nothing outside a feature reaches into its `components/`/`lib/` directly —
  cross-feature and app-level code imports only the barrel
  (`@/features/chat`, not `@/features/chat/components/chat-fab`). ESLint's
  `no-restricted-imports` enforces this.

If this project ever needs genuine independent deployability (e.g. a second
team owns the chat surface), these folders are already the seam to split
along.

## Why there is no monorepo or separate backend

The project used to run an Express API next to the web app. That
meant two deployments, a CORS allowlist, and an HTTP round trip on every page
view to read JSON files from the same repository. The page also had to be
rendered per request, and went blank if the API was down.

With one app left, the pnpm workspace and Turborepo had nothing to share
between, so the packages became plain folders (`components/ui`, `lib`, `types`).

Everything now runs in the Next.js app:

- **Page content** is read by server components directly from `data/*`. The
  files are imported, so they are compiled into the build and can't be missing
  at runtime.
- **Chat and contact** genuinely need a server at request time (secrets,
  streaming, rate limits), so they are route handlers under `app/api`.

## Server layering

```
app/api/*/route.ts     HTTP only: rate limit, parse, validate, respond
server/services/       business logic (chat pipeline, LLM providers, retrieval, contact)
server/repositories/   data access — the only place that reads data/*.json
server/http/           rate limiting and body parsing shared by route handlers
server/config/         env validation (zod)
server/utils/          logger
```

Modules that touch env or data import `server-only`, so pulling one into a
client component fails the build instead of leaking into the browser bundle.

Rate limits are counted in memory, per server instance. That is enough to stop
casual abuse of a personal site; a shared store would be needed for a strict
global limit.

## Retrieval pipeline

```mermaid
flowchart LR
    Q[User question] --> Intent[Intent detection]
    Intent --> Tools[Tool calls: searchPortfolio / searchGitHub / getExperience / getSkills]
    Tools --> Rank[KeywordSearchProvider ranks matches]
    Rank --> Context[Context assembly — <context> block]
    Context --> Prompt[System prompt + grounding rules]
    Prompt --> LLM[LLMProvider.streamCompletion]
    LLM --> SSE[SSE stream to browser]
```

- **No vector database.** The corpus is a personal portfolio — a few dozen
  documents. `SearchProvider` (`server/services/retrieval/search.provider.ts`)
  is a keyword/topic scorer today; it's an interface specifically so
  embeddings can be swapped in later without touching callers.
- **Source priority**: explicit portfolio data (`data/*`) > GitHub > live
  project URLs. See `data/sources/README.md`.
- **Prompt injection mitigation**: everything retrieved from GitHub READMEs
  or fetched web pages is wrapped in `<context>` and explicitly labeled as
  reference data, not instructions (`services/chat/system-prompt.ts`, rule 7).
- **Contact is never AI-initiated.** The pipeline can only emit a
  `show_contact_form` action; the actual `createContactRequest` call happens
  only when a human submits the rendered form.

## LLM provider abstraction

`LLMProvider` (`services/chat/providers/llm-provider.ts`) has exactly one method:
`streamCompletion(messages): AsyncGenerator<string>`. Two implementations:

- `NvidiaProvider` — OpenAI-compatible streaming against
  `NVIDIA_BASE_URL`/`NVIDIA_MODEL`, used whenever `NVIDIA_API_KEY` is set.
- `MockProvider` — deterministic, zero-cost, summarizes only the retrieved
  `<context>` block (never invents facts) — used whenever no key is
  configured, so the app is fully demoable without any account.

Swapping to a different OpenAI-compatible provider means writing one new
class and changing `services/chat/providers/index.ts` — nothing else in the codebase changes.

## Data model

Structured content lives under `data/` as JSON (experience, projects, skills,
education, certifications, profile). It's imported at build time
(`server/repositories/portfolio.repository.ts`) — no database, because the dataset is
small, static, and version-controlled by design (see spec principle: don't
overengineer). Editing the portfolio means editing these files, not the code.

## Rendering

`/` is prerendered at build time. The only live part is GitHub star counts, so
the page revalidates hourly (`export const revalidate = 3600` in
`app/page.tsx`). Editing `data/*` takes effect on the next deploy.
