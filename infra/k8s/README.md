# Deploying with kustomize

One Deployment: the Next.js app serves the site and its `/api/*` route handlers.

## 1. Secrets

```bash
cp infra/k8s/.env.secrets infra/k8s/.env.secrets.local
# fill in real values in .env.secrets.local — it's gitignored, .env.secrets stays a blank template
```

These reach the pod as environment variables at runtime. See
`.env.example` for every variable the app reads.

## 2. Build the image

`NEXT_PUBLIC_SITE_URL` is inlined at **build time** (OpenGraph, robots and
sitemap URLs), so pass it as a build arg. Setting it on the pod has no effect.

```bash
docker build -f Dockerfile -t my-portfolio-web:local \
  --build-arg NEXT_PUBLIC_SITE_URL=http://localhost:30002 .
```

## 3. Apply

```bash
kubectl apply -k infra/k8s
```

If this namespace was deployed before the API was folded into the web app,
remove the leftovers once:

```bash
kubectl -n sumanthportfolio delete deployment/api-deployment service/portfolio-app-api-service
```

## Access (local single-node cluster — Docker Desktop / minikube)

`http://localhost:30002` (NodePort). For a real cluster, put it behind an
Ingress with TLS instead of exposing the NodePort directly.
