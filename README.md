# `@tin0d0`

A typed full-stack boilerplate. Hono on Cloudflare Workers, a Vite SPA,
a Next.js marketing site, a Next.js docs site, and a tiny edge router
that fans path-based traffic to the right origin.

The conventions for everything — naming, error handling, auth, repos,
services — live in [`CLAUDE.md`](./CLAUDE.md). Read that first if you're
adding code; this README is the operator's manual.

## Apps

| Path           | What it is                              | Dev port | Prod hostname         |
| -------------- | --------------------------------------- | -------- | --------------------- |
| `apps/api`     | JSON API (Hono on Cloudflare Workers)   | `:8787`  | `api.example.com`     |
| `apps/app`     | Product SPA (Vite + React, base `/app`) | `:5173`  | `example.com/app/*`   |
| `apps/web`     | Marketing site (Next.js 15 SSR)         | `:3000`  | `example.com/*`       |
| `apps/docs`    | Documentation site (Next.js + MDX)      | `:3001`  | `docs.example.com`    |
| `apps/edge`    | Apex fan-out worker (path routing)      | `:8788`  | `example.com` (apex)  |
| `apps/gateway` | WebSocket gateway (separate runtime)    | TBD      | `gateway.example.com` |
| `apps/mobile`  | Expo / React Native client              | n/a      | n/a                   |

The edge worker only sees apex traffic. `api.*`, `docs.*`, and
`gateway.*` resolve via DNS straight to their respective workers — they
never pass through the apex router.

## Packages

| Path                         | What it is                                                                       |
| ---------------------------- | -------------------------------------------------------------------------------- |
| `packages/common`            | Wire-shape types, enums, snowflake utility, `ApiError`                           |
| `packages/db`                | Postgres migrations (ley) — see [packages/db/README.md](./packages/db/README.md) |
| `packages/ui`                | Shared design-system primitives (placeholder)                                    |
| `packages/eslint-config`     | Shared ESLint config                                                             |
| `packages/typescript-config` | Shared base `tsconfig.json`                                                      |

## Quick start

```bash
# Prereqs: pnpm 9.15.4, Node 22+
pnpm install

# Per-app + per-package config. Each example file lists every var the
# app reads — copy whichever ones you'll actually run.
cp apps/api/.dev.vars.example       apps/api/.dev.vars       # required
cp apps/app/.env.example            apps/app/.env.local      # SPA dev
cp apps/mobile/.env.example         apps/mobile/.env         # Expo dev
cp apps/edge/.dev.vars.example      apps/edge/.dev.vars      # optional, only for local routing tests
cp apps/gateway/.dev.vars.example   apps/gateway/.dev.vars   # optional today
cp packages/db/.env.example         packages/db/.env.development

# Run migrations against the configured Postgres
pnpm --filter @tin0d0/db migrate:dev

# Run everything
pnpm dev
```

Once `pnpm dev` is up:

| URL                            | What                                                                               |
| ------------------------------ | ---------------------------------------------------------------------------------- |
| `http://localhost:3000`        | Marketing (Next)                                                                   |
| `http://localhost:5173/app/`   | SPA (Vite, with HMR)                                                               |
| `http://localhost:3001`        | Docs (Next + MDX)                                                                  |
| `http://localhost:8787/health` | API health check                                                                   |
| `http://localhost:8788`        | Edge router (proxy targets are placeholder hostnames in `apps/edge/wrangler.toml`) |

The edge router defaults to production-shaped origins. Local dev is
simpler if you hit each app directly — the edge router is mainly for
verifying the routing config matches what production will do.

## Conventions

A short pointer; the source of truth is [`CLAUDE.md`](./CLAUDE.md).

- **TypeScript only**, strict mode, no `any`.
- **Files and folders**: `kebab-case` everywhere — `todo-item.tsx`
  exports `TodoItem`.
- **Database fields and JSON over the wire**: `snake_case`.
- **TypeScript variables**: `camelCase`.
- **Repos** export a single object (`userRepo`), all SQL lives there.
- **Services** export a single object (`userService`), business logic
  lives there. Services receive `sql` as a parameter, never reach for
  `c.get('db')` themselves.
- **Errors** flow through `ApiError`, not `c.json(...)` directly.
- **Auth** is bearer-token, signed with HMAC-SHA256 via Web Crypto.
- **Permissions** funnel through one `can(actorId, action)` function
  — new permissions are new variants of the `Action` discriminated
  union.

## Deploy

Deploy targets are independent — each `apps/*` directory deploys on its
own. Cloudflare credentials (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`)
need to be set in the GitHub Actions secrets before any of the workers
can ship from CI.

```bash
# Workers — runs gateway → api → edge in order. Cross-binding deps
# require this exact sequence (api binds to gateway's DO classes,
# Cloudflare rejects the api deploy if gateway hasn't shipped yet).
pnpm deploy:prod

# Or run them individually if you only want to redeploy one:
pnpm --filter @tin0d0/gateway deploy:prod
pnpm --filter @tin0d0/api     deploy:prod
pnpm --filter @tin0d0/edge    deploy:prod

# Static sites — push the build output to Cloudflare Pages (or your host)
pnpm --filter @tin0d0/app  build  # → apps/app/dist
pnpm --filter @tin0d0/web  build  # → apps/web/.next (use Vercel, or Pages adapter)
pnpm --filter @tin0d0/docs build  # → apps/docs/.next
```

The same ordering is enforced in CI by [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) — its `needs:` chain (`gateway → api → edge`) makes the dependency structural so a future hand never gets it backwards.

Production secrets get set with `wrangler secret put NAME --env prod`
inside each worker's directory — never committed to `wrangler.toml`.

For database changes, see
[`packages/db/README.md`](./packages/db/README.md). Always run the
migration **before** the code that depends on it, and use the
expand/contract pattern for anything breaking.

## CI

[`.github/workflows/ci.yml`](./.github/workflows/ci.yml) runs `lint`,
`typecheck`, and `build` across every workspace package on every PR
and push to `main`. Runs are cancelled when a new commit lands on the
same ref.

There's no deploy workflow yet — deploy is manual until you're ready
to wire `wrangler deploy --env prod` to a tag push or a release event.

## Hooks

Pre-commit hooks live in [`lefthook.yml`](./lefthook.yml). After the
first `pnpm install`, run:

```bash
pnpm exec lefthook install
```

That wires `.git/hooks/pre-commit` (eslint + prettier on staged files)
and `.git/hooks/commit-msg` (commitlint with the `feat / fix / misc`
type set per `CLAUDE.md`).
