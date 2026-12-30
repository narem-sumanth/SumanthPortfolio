# Data sources

This directory documents where the portfolio's knowledge comes from and the
priority used when sources conflict (see `lib/retrieval`).

1. `data/*` (this repository) — explicit, hand-authored portfolio data. Always wins.
2. GitHub (`GITHUB_USERNAME` in `.env`) — public repository metadata, fetched live and cached.
3. Live project URLs (`project.live` in `data/projects.json`) — fetched only when a
   visitor asks about that specific project, with a timeout, size cap, and SSRF-safe validation.

LinkedIn is intentionally **not** scraped. If you want LinkedIn content reflected in
answers, export the relevant details into `data/profile.json` or
`data/experience.json` yourself.

## Files the data points to

- `profile.json` → `seo`: the title and description search engines and link previews show.
- `faq.json`: the "Quick answers" on the Readme, also given to search engines as structured data.
- `profile.json` → `resume`: the résumé PDF in `public/`. Replace the file there to update it.
- `projects.json` → `screenshots`: images in `public/projects/`.
- `projects.json` → `architecture`: the "How it's built" diagram. Each entry in `layers` is a row, drawn top to bottom.
