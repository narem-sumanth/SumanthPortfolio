# Deployment

One Next.js project at the repo root. It serves the site and its `/api/*` route
handlers.

## Vercel (recommended)

- Root Directory: **empty** (the repo root). If the project was created when the
  app lived in `apps/web`, clear that setting or the build will fail.
- Environment variables: everything you use from `.env.example`.
  `NEXT_PUBLIC_SITE_URL` is read at build time, so redeploy after changing it.

Any Node host works too: `pnpm build`, then `pnpm start`.

## Moving from the two-app setup

The Express API used to be deployed on its own. To retire it:

1. Copy its environment variables (`NVIDIA_*`, `GITHUB_*`, `GOOGLE_SEARCH_*`,
   `CONTACT_WEBHOOK_URL`) to the web project.
2. Deploy the web app and check that chat and contact work.
3. Delete the old API project, and `API_URL` / `CORS_ORIGINS` wherever they
   are still set. Nothing reads them any more.

## Docker

```bash
docker compose up --build   # http://localhost:3002
```

`Dockerfile` uses Next.js
[standalone output](https://nextjs.org/docs/pages/api-reference/next-config-js/output),
so the runtime image holds only the traced server bundle and static assets. Pass
`--build-arg NEXT_PUBLIC_SITE_URL=https://your.site` for correct OpenGraph and
sitemap URLs. For Kubernetes, see `infra/k8s/README.md`.

## Environment checklist

- [ ] `NEXT_PUBLIC_SITE_URL` set to the public URL of the site
- [ ] `NVIDIA_API_KEY` set (optional — falls back to `MockProvider` if unset)
- [ ] `GITHUB_USERNAME` set to your GitHub handle
- [ ] `CONTACT_WEBHOOK_URL` set. Without it, contact submissions are only
      logged by id and **the message itself is lost**
