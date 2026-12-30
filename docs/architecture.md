# Architecture

## Product shape

This is not a portfolio with a chatbot bolted on, nor a chatbot with a
portfolio bolted on — the two are one surface. `/` renders the portfolio
(profile, experience, skills, projects, certifications, education) server-side
from the same data the chat pipeline reads. The AI chat is not a
separate mode; it's a terminal docked beside the open window
(`components/terminal`), which takes plain questions and a few commands
(`lib/terminal.ts`). `Workspace` shows one window at a time, chosen by the URL
hash (`#work`, `#projects/vizlyra`, or `#work:12` for line 12 of its code); below the `lg` breakpoint the terminal is
a window of its own at `#ask`. Every window is in the server-rendered HTML. A legacy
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
- `components/` — all React components, grouped by area: `ui` (primitives),
  `layout` (theme), `workspace` (the one-screen shell), `windows` (what each
  window shows), `terminal` (the AI chat).
- `lib/` — everything else: portfolio data access, the chat pipeline, LLM
  providers, retrieval sources, contact handling, small helpers.
- `types/` — shared domain and API types.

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

## Server code

```
app/api/*/route.ts   HTTP only: rate limit, parse, validate, respond
lib/portfolio.ts     the only place that reads data/*.json
lib/chat/            chat pipeline, tools, system prompt
lib/llm/             LLM providers
lib/retrieval/       sources the chat can search
lib/contact.ts       contact validation, honeypot, webhook
lib/env.ts           env validation (zod)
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
  documents. `SearchProvider` (`lib/retrieval/search.ts`)
  is a keyword/topic scorer today; it's an interface specifically so
  embeddings can be swapped in later without touching callers.
- **Source priority**: explicit portfolio data (`data/*`) > GitHub > live
  project URLs. See `data/README.md`.
- **Prompt injection mitigation**: everything retrieved from GitHub READMEs
  or fetched web pages is wrapped in `<context>` and explicitly labeled as
  reference data, not instructions (`lib/chat/system-prompt.ts`, rule 7).
- **Contact is never AI-initiated.** The pipeline can only emit a
  `show_contact_form` action; the actual `createContactRequest` call happens
  only when a human submits the rendered form.

## LLM provider abstraction

`LLMProvider` (`lib/llm/types.ts`) has exactly one method:
`streamCompletion(messages): AsyncGenerator<string>`. Two implementations:

- `NvidiaProvider` — OpenAI-compatible streaming against
  `NVIDIA_BASE_URL`/`NVIDIA_MODEL`, used whenever `NVIDIA_API_KEY` is set.
- `MockProvider` — deterministic, zero-cost, summarizes only the retrieved
  `<context>` block (never invents facts) — used whenever no key is
  configured, so the app is fully demoable without any account.

Swapping to a different OpenAI-compatible provider means writing one new
class and changing `lib/llm/index.ts` — nothing else in the codebase changes.

## Data model

Structured content lives under `data/` as JSON (experience, projects, skills,
education, certifications, profile). It's imported at build time
(`lib/portfolio.ts`) — no database, because the dataset is
small, static, and version-controlled by design (see spec principle: don't
overengineer). Editing the portfolio means editing these files, not the code.

## Rendering

`/` is prerendered at build time. The only live part is GitHub star counts, so
the page revalidates hourly (`export const revalidate = 3600` in
`app/page.tsx`). Editing `data/*` takes effect on the next deploy.
