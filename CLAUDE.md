# Project Conventions

Rules and patterns for this codebase. Follow these strictly unless explicitly told otherwise.

## Git

- Commit after finishing any thought or set of changes — don't batch unrelated work into one commit.
- Commit message format: `<type>: <short description>` in lowercase.
- Allowed types: `feat:` (new feature), `fix:` (bug fix), `misc:` (chore/cleanup/refactor/docs/etc).
- Keep the subject line short and imperative ("add crew inputs", not "added crew inputs").
- Never add `Co-Authored-By: Claude` (or any Claude co-author trailer) to commits.

## Code Philosophy

- **Never nest.** Use early returns, guard clauses, and inversion to keep code flat. If a function has more than one level of nesting, refactor it.
- Write simple, elegant code. Fewer lines that read like plain English beat clever one-liners.
- Comments exist as documentation for the team — explain _why_, not _what_.
- TypeScript only — never JavaScript. Avoid `any`. Prefer inference where the type is obvious.

## Naming

- **Files and folders:** `kebab-case` everywhere — components, hooks, utils, routes, all of it.
- **Variables and functions:** Short, clear, real words. Prefer `items` over `itemArray`, `total` over `calculatedTotalValue`. Don't abbreviate — `button` not `btn`, `message` not `msg`.
- **Database fields and JSON over the wire:** `snake_case` always.
- **TypeScript variables:** `camelCase`.
- **React components:** `PascalCase` exports, `kebab-case` filenames (`todo-item.tsx` exports `TodoItem`).

## General Rules

- No `default` exports except for pages/routes if the framework requires it.
- Prefer `const` arrow functions for components, handlers, and module-level helpers — not `function` declarations.
- Imports grouped: external libs → internal paths → types.

## Enums

Use integer enums for fixed sets of values. The database stores the raw integer (`type 0`, `type 3`), and TypeScript uses a `const` object with a dual type extraction pattern.

### Pattern

```ts
export const DumpSiteType = {
    ASPHALT_RECYCLER: 0,
    CONCRETE_CRUSHER: 1,
    HARDFILL: 2,
    LANDFILL: 3,
    SCRAP_YARD: 4,
} as const;
export type DumpSiteType = (typeof DumpSiteType)[keyof typeof DumpSiteType];
```

### Rules

- Always start at `0` and increment by `1`
- Never use TypeScript's `enum` keyword — use `as const` objects
- Never use string enums — always integers
- Pair each enum with a static metadata array (`DUMP_SITE_ITEMS`, etc.) for display labels and descriptions
- Database columns that hold enum values use `INTEGER`, not `TEXT`
- The `const` object is the single source of truth — never duplicate the values

## Inline Entity References

User-authored text (notes, comments, descriptions) supports a lightweight token syntax for referencing entities inline. Content is stored as plain text with tokens — never HTML or rich text. The client parses tokens and renders them as interactive elements.

### Token Format

All tokens follow the pattern `<TYPE:ID>` where `TYPE` is a short entity prefix and `ID` is the snowflake ID.

| Type             | Token                    | Renders as                |
| ---------------- | ------------------------ | ------------------------- |
| User             | `<@USER_ID>`             | @display name, clickable  |
| Project          | `<#PROJECT_ID>`          | #project name, linked     |
| Estimate         | `<est:ESTIMATE_ID>`      | linked estimate reference |
| Item             | `<item:ITEM_ID>`         | linked item reference     |
| Timestamp        | `<t:UNIX_SECONDS>`       | localized date/time       |
| Styled timestamp | `<t:UNIX_SECONDS:STYLE>` | formatted per style flag  |

Timestamp styles:

| Style | Output                           |
| ----- | -------------------------------- |
| `d`   | 04/10/2026                       |
| `D`   | April 10, 2026                   |
| `t`   | 2:30 PM                          |
| `T`   | 2:30:00 PM                       |
| `f`   | April 10, 2026 2:30 PM (default) |
| `F`   | Saturday, April 10, 2026 2:30 PM |
| `R`   | 3 hours ago                      |

### Rules

- Store raw text with tokens in the database — never pre-resolve to names or HTML
- Client resolves tokens at render time using local cache or fetches as needed
- Markdown is supported alongside tokens (subset: bold, italic, code, links, lists)
- Unknown or unresolvable tokens render as plain text fallback (e.g. `@unknown`)
- New entity types get a short, unique prefix — keep it under 5 characters
- Timestamps display in the viewer's local timezone, never the author's

## User Identity Fields

Rules for user-facing identity strings. A single procedural validator in a shared package is the source of truth; the frontend re-declares the same rule as a Zod schema for React Hook Form integration. Never trust the client — always re-validate on the server with the same function.

### Username

- Length 2-32 characters
- Allowed characters: `/^[a-zA-Z0-9._]+$/` — letters, digits, periods, underscores
- Consecutive periods (`..`) are rejected
- Uniqueness enforced case-insensitively (`LOWER(username)`), stored as-entered
- Updates capped at once per 30 days — handles are identity, not display text

### Display Name

- Length 1-32 characters
- Any Unicode accepted — no character class restrictions
- Impersonation blocklist: reject when the name contains the brand token alongside `\b(staff|system|admin|mod|moderator)\b` (case-insensitive). Extend the blocklist when new privileged roles land
- Defaults to the username on account creation, updatable independently after

### Password

- Length 12-256 characters. Length is the cheapest meaningful floor
- No complexity regex (no forced uppercase / digit / symbol classes) — they fight password managers and don't meaningfully raise entropy over length
- Hash with **scrypt** via `@noble/hashes`. All hashing and verification goes through `services/password.service.ts` — no module ever calls `scrypt` directly. See the Password Hashing section under Backend for the full pattern, including the parameter-embedding format that lets the cost floor rise over time without a flag-day migration
- Never log, serialize, or return the password or its hash — not in errors, not in debug payloads, not in audit `meta`

### Error Messages

- Field errors are specific about the rule ("Username can only contain letters, numbers, periods, and underscores")
- Authentication errors are generic about the outcome ("Invalid email or password") — never "user not found" or "wrong password"
- Email-keyed endpoints (login, forgot-password) return the same response shape whether or not the account exists

---

# Frontend

## Tech Stack

- **React** (latest) + **TypeScript**
- **Vite** (latest) as build tool
- **TailwindCSS** (latest) for styling
- **Zustand** for state management
- **shadcn/ui** for UI primitives

## Project Structure

```
src/
  components/          # flat — all .tsx component files live here
    todo-list.tsx
    todo-item.tsx
    header.tsx
    sidebar.tsx
  components/ui/       # shadcn/ui primitives only
    button.tsx
    dialog.tsx
    input.tsx
  hooks/
  stores/
  lib/
  types/
```

Components use a **flat folder structure** — no nesting component folders inside component folders. Every component is a single file in `components/`. The only subfolder is `ui/` for shadcn.

## React Components

- One component per file.
- File name matches the component: `todo-item.tsx` exports `TodoItem`.
- Colocate types at the top of the file when they're only used there. Shared types go in `types/`.
- Prefer composition over prop drilling.

## HTML Shell

The static `index.html` is the runtime-config shell, not just a structural wrapper for the bundle. Environment-varying values (URLs, public keys, build metadata) live in a `window.GLOBAL_ENV` block injected at the top of `<head>` by the server. The bundle reads from `window.GLOBAL_ENV` for anything that varies between deployments; `import.meta.env` is reserved for true build-time constants only.

The reason: shipping one bundle that runs against multiple environments (preview deploys, staging, prod, self-hosted) without a rebuild. The bundle is environment-agnostic; the shell is environment-specific.

### What Goes in `GLOBAL_ENV` vs. Build-Time

The decision rule:

| Belongs in `GLOBAL_ENV` (runtime shell)      | Belongs in `import.meta.env` (build-time)                          |
| -------------------------------------------- | ------------------------------------------------------------------ |
| URLs (API, gateway, CDN, media hosts)        | `MODE` / `NODE_ENV` (used for tree-shaking)                        |
| Public keys (Stripe pk\_, Sentry DSN, Adyen) | Feature flags that gate dead-code elimination                      |
| Build metadata (version hash, build number)  | Anything used inside `if (...)` that the compiler should eliminate |
| Release tags, environment names              | Asset URLs Vite resolves at build time                             |
| Anything that varies per deployment          |                                                                    |

If you're not sure, ask: _can this value change without rebuilding the bundle?_ If yes, shell. If no, build-time.

### Public vs. Secret

`GLOBAL_ENV` is rendered into HTML the browser receives. Everything in it is **public** by definition. Only put values there that are explicitly designed to be exposed:

- Sentry DSNs — public by design, only authorize "send events to this project"
- Stripe publishable keys (`pk_live_...`, `pk_test_...`) — public by design
- Adyen / Braintree client keys — public by design
- API endpoint URLs — obviously public

**Never** put server secrets in `GLOBAL_ENV` — API keys, signing secrets, OAuth client secrets, database URLs. Those are server-only and stay in the API's `env.ts`.

### Subdomain Partitioning

Different traffic classes get different subdomains, even if they all currently CNAME to the same load balancer. The pattern is `<purpose>.<your-domain>`:

| Subdomain                 | Purpose                                                      |
| ------------------------- | ------------------------------------------------------------ |
| `api.example.gg`          | Main HTTP API                                                |
| `gateway.example.gg`      | WebSocket gateway (long-lived connections, separate scaling) |
| `cdn.example.gg`          | Static assets (immutable, edge-cached, public)               |
| `media.example.gg`        | User-uploaded media (auth'd reads, variable size)            |
| `images-ext-*.example.gg` | External image proxy (sandboxes untrusted fetches)           |

Why this matters even if everything points to one origin today: **separate subdomains let you put different scaling, caching, CSP, and CDN policies on different traffic classes without rewriting URLs in code.** Flipping `gateway` to a different host later is a shell config change, not a code change. Coupling everything to `example.gg/api`, `example.gg/ws`, etc. forces a migration when you eventually need to split them.

### Build Metadata

Every shell carries enough metadata to correlate a deployed bundle back to the exact build that produced it:

| Field             | Source                                         | Used by                                    |
| ----------------- | ---------------------------------------------- | ------------------------------------------ |
| `BUILT_AT`        | Build timestamp (ms since epoch)               | Debug headers, support tickets             |
| `BUILD_NUMBER`    | CI build number                                | Version drawer in app settings             |
| `VERSION_HASH`    | Full git commit SHA                            | Sentry release tag, debug info             |
| `SENTRY_RELEASE`  | Formatted release string (`<date>-<hash>-app`) | Sentry init, event grouping                |
| `RELEASE_CHANNEL` | `stable` / `canary` / `ptb`                    | Conditional feature gates, support routing |

Build metadata is read by the Sentry init (see Observability) so every event auto-tags with the build that produced it. No app code has to remember to attach release info — it's structurally guaranteed by the shell.

### Sentry Tags

A dedicated `SENTRY_TAGS` block in `GLOBAL_ENV` carries every tag that should auto-attach to every Sentry event. The Sentry init reads this once at startup and configures the SDK to apply them globally — no per-capture tagging needed.

```ts
SENTRY_TAGS: {
    buildId:   '0a1bd50a37560e6479a32a4de6b733bf3d1e39a8',
    buildType: 'normal',
    channel:   'stable',
}
```

New auto-tags get added here. App code never calls `Sentry.setTag` — if a tag should apply to every event, it belongs in the shell.

### Reading `GLOBAL_ENV` from the Bundle

Type the global once and import it everywhere. Never reach for `(window as any).GLOBAL_ENV` inline.

```ts
// types/global-env.ts
export type GlobalEnv = {
    NODE_ENV: 'production' | 'development';
    BUILT_AT: string;
    BUILD_NUMBER: string;
    VERSION_HASH: string;
    RELEASE_CHANNEL: 'stable' | 'canary' | 'ptb';
    SENTRY_RELEASE: string;
    SENTRY_DSN: string | null;
    SENTRY_TAGS: Record<string, string>;

    API_ENDPOINT: string;
    GATEWAY_ENDPOINT: string;
    CDN_HOST: string;
    MEDIA_ENDPOINT: string;

    STRIPE_KEY: string;
    // ... rest
};

declare global {
    interface Window {
        GLOBAL_ENV: GlobalEnv;
    }
}

// lib/env.ts
// One canonical re-export so callers don't reach into window directly.
// Makes mocking trivial in tests — swap this module's export.
export const env = window.GLOBAL_ENV;
```

```ts
// services/sentry.ts
import { env } from '@/lib/env';

if (env.SENTRY_DSN) {
    Sentry.init({
        dsn: env.SENTRY_DSN,
        release: env.SENTRY_RELEASE,
        environment: env.NODE_ENV,
        initialScope: { tags: env.SENTRY_TAGS },
    });
}
```

### Local Dev

Vite serves a dev `index.html` that hard-codes a `GLOBAL_ENV` block pointing at local services (`api.localhost`, `gateway.localhost`, etc.). The dev shell sets `SENTRY_DSN: null` so Sentry stays off in dev — see the Observability section for the no-op behavior.

A small Vite plugin or a separate `index.dev.html` is the standard pattern. Keep the dev shell in version control so new contributors don't have to assemble it from scratch.

### Static Meta

The shell is also where social-media meta tags live. Crawlers don't run JS, so OG/Twitter/oembed tags must be in the static HTML response. Mark the relevant block with HTML comments so server-rendered overrides (per-route OG tags) have an obvious replacement target:

```html
<!-- section:seometa -->
<meta property="og:title" content="..." />
<meta property="og:description" content="..." />
<meta property="og:image" content="..." />
<meta name="twitter:card" content="summary_large_image" />
<!-- endsection -->

<!-- section:title -->
<title>Default title</title>
<!-- endsection -->
```

When a route needs custom OG tags (shared invite links, public profiles, etc.), the server replaces the marked section before serving. Without the markers, you end up with regex matches that break when the markup shifts.

### Rules

- The bundle reads runtime config from `window.GLOBAL_ENV` only — never from `import.meta.env` for environment-varying values.
- Anything in `GLOBAL_ENV` is **public**. Server secrets never go in the shell.
- New environment-varying config goes in the `GlobalEnv` type first, then `GLOBAL_ENV` in the shell, then is consumed via `@/lib/env`.
- New traffic classes get their own subdomain in the shell, even if they CNAME to the same origin today. Don't bake `example.gg/<purpose>` into code.
- Build metadata (`VERSION_HASH`, `BUILD_NUMBER`, `BUILT_AT`, `SENTRY_RELEASE`) is set by CI at build time and injected into the served HTML — never hardcoded in the repo.
- `SENTRY_TAGS` is the only place tags get added globally. App code never calls `Sentry.setTag` for values that should apply to every event.
- Static meta sections (OG tags, title) get HTML comment markers (`<!-- section:name -->` / `<!-- endsection -->`) so server-rendered overrides have a stable replacement target.

## Error Boundaries

A root `<ErrorBoundary>` wraps `<App />` in `main.tsx`. It catches render-tree errors, swaps in a recovery UI, and reports to Sentry with the full component stack.

### What it catches vs. doesn't

| Caught                                                         | Not caught                                                                                                                           |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Errors during render / lifecycle / constructors in the subtree | Event handler errors (`onClick`, `onSubmit`) — wrap in try/catch or let them bubble to Sentry's global handler                       |
| Any child component throwing synchronously                     | Async errors (`setTimeout`, `fetch().then()`, unhandled promise rejections) — Sentry's global handlers catch these, not the boundary |
| —                                                              | Errors inside the ErrorBoundary's own fallback UI                                                                                    |

### Rules

- **One root-level boundary** is already in place in `main.tsx`. Do not remove it.
- **Add a nested boundary** around any feature that (a) is independently recoverable and (b) you don't want to take the whole app down — e.g. the PDF viewer, the estimator pane. A nested boundary's fallback replaces only that subtree; the rest of the app keeps running.
- **Never catch errors just to swallow them.** If you need an error boundary for UI reasons, it must still call `Sentry.captureException` in `componentDidCatch`.
- **Async + event-handler errors need their own handling.** For async: let it throw; Sentry's `unhandledrejection` hook catches it. For event handlers: wrap in try/catch and either show a toast or re-throw inside a `useEffect` (re-throwing inside render is what escalates to the boundary).

### Testing

Temporary render-time throw in any component body proves the boundary works:

```tsx
function SomePage() {
    throw new Error('boundary test');
}
```

You should see the fallback UI and a Sentry event with a component stack. Revert after verifying.

## Zustand Stores

Each store owns a single domain. Keep stores small and focused — many small stores over one god store.

### Store Structure

Separate state from behavior. All functions live under an `actions` key with a dedicated type.

```ts
type TodoActions = {
    add: (todo: Todo) => void;
    remove: (id: string) => void;
    toggle: (id: string) => void;
};

type TodoStore = {
    todos: Todo[];
    actions: TodoActions;
};
```

### Hook Selectors

Every store exports granular hook selectors. Components never call `useStore()` directly — this prevents unnecessary rerenders.

```ts
// store definition file
export const useTodos = () => useTodoStore((s) => s.todos);
export const useTodoActions = () => useTodoStore((s) => s.actions);
```

```tsx
// component usage
const { add, remove } = useTodoActions();
const todos = useTodos();
```

Never destructure the entire store. Always select the narrowest slice needed.

---

# Backend

## Tech Stack

- **Hono** (latest) — HTTP framework
- **Cloudflare Workers** — runtime, deployed via Wrangler
- **TypeScript** — strict mode, no `any`
- **Neon Postgres** via `@neondatabase/serverless` — the only Postgres driver that works in V8 isolates without raw TCP
- **Web Crypto API** — for all auth-token crypto (HMAC signing, hashing, random bytes). `node:crypto` is reserved for legacy code paths only
- **`@noble/hashes`** — for password hashing (scrypt). Pure-JS, audited, zero-dependency
- **Zod** + **`@hono/zod-validator`** for request validation
- **`@sentry/cloudflare`** for backend observability

The whole backend is a single typed `Hono<AppEnv>` instance. Context vars (`session`, `user`, `requestId`, etc.) are typed on `AppEnv['Variables']`; runtime bindings (DB URL, secrets, KV namespaces) are typed on `AppEnv['Bindings']`. Both inferred everywhere downstream — no `Express.Request` declaration merging, no `.d.ts` shims, no `process.env` reads.

Why Workers over Lambda: V8 isolates start in single-digit milliseconds (no cold-start tax), the runtime is global by default (every request hits the nearest POP), and pricing scales better for typical API loads. The cost is the runtime constraints: no raw TCP, no long-lived connections, capped CPU time per request, no `process.env`. Every section below is shaped by those constraints.

## Database Access

Postgres access goes through `@neondatabase/serverless`. The driver tunnels the wire protocol over HTTP (one-shot queries) or WebSocket (interactive transactions) because Workers can't open raw TCP. Every query in the codebase routes through `DbManager` — never construct `neon()` / `Pool` / `Client` directly.

```ts
// db/manager.ts
import { neon, Pool } from '@neondatabase/serverless';
import type { ExecutionContext } from 'hono';

// `neon()` returns a tagged-template function that runs each query as a
// single HTTPS request. It's stateless, has no per-request setup cost,
// and is the right default for everything that isn't a transaction.
//
// `Pool` opens a WebSocket-backed connection. It's required for
// interactive transactions (BEGIN / multiple queries / COMMIT) but
// connections cannot outlive a single request on Workers — the runtime
// kills any socket the moment the response stream ends. So pools live
// for the duration of one transaction, and we hand them to
// `ctx.waitUntil(pool.end())` so cleanup doesn't block the response.
export class DbManager {
    static getInstance(databaseUrl: string) {
        return neon(databaseUrl);
    }

    static async runInTransaction<T>(
        databaseUrl: string,
        ctx: ExecutionContext,
        fn: (tx: TaggedSql) => Promise<T>,
    ): Promise<T> {
        const pool = new Pool({ connectionString: databaseUrl });
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const result = await fn(wrapClient(client));
            await client.query('COMMIT');
            return result;
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
            // Close the pool out-of-band — waitUntil keeps the runtime
            // alive past the response without blocking the user.
            ctx.waitUntil(pool.end());
        }
    }
}
```

Repositories receive the `sql` function as their first argument, sourced from `c.var.db` (set by a tiny middleware that calls `DbManager.getInstance(c.env.DATABASE_URL)` once per request). Transactions receive the wrapped tagged-template `tx` and use it identically — same syntax inside and outside transactions.

```ts
// example repository call
const [user] = await sql`SELECT * FROM users WHERE id = ${id}`;

// inside a transaction
await DbManager.runInTransaction(
    c.env.DATABASE_URL,
    c.executionCtx,
    async (tx) => {
        await tx`UPDATE users SET email = ${newEmail} WHERE id = ${userId}`;
        await tx`INSERT INTO audit_events (user_id, kind) VALUES (${userId}, 'email_change')`;
    },
);
```

### Rules

- Always use `DbManager.getInstance(c.env.DATABASE_URL)` — never `neon(...)` / `new Pool(...)` directly
- Wrap multi-statement operations in `DbManager.runInTransaction()`
- Never call `BEGIN` / `COMMIT` / `ROLLBACK` manually
- Nested transactions throw — restructure code instead of working around it
- All queries live in `repositories/` — handlers and business logic never write SQL
- One repository module per table, exported as a single object (e.g. `usersRepo`)
- Use tagged template syntax: `` sql`SELECT * FROM users WHERE id = ${id}` ``
- `Pool` and `Client` instances must never be cached at module scope — they cannot outlive a request on Workers. `runInTransaction` constructs and closes them per transaction.
- Prefer the HTTP-based `neon()` function (the default `getInstance` returns) for everything that isn't a transaction — it has no connection lifecycle to manage and is faster cold.

## Services

Business logic lives in `services/`. Services orchestrate repositories, run pure-function transformations, and own anything that isn't a SQL query. They never write SQL directly — that's the repo's job.

Each service module exports **one object** whose name matches the file: `auth.service.ts` exports `authService`, `user.service.ts` exports `userService`, `password.service.ts` exports `passwordService`. Helpers stay private inside the file unless they're explicitly part of the public surface. The shape mirrors repos exactly — `userRepo` and `userService` read identically at call sites.

```ts
// services/user.service.ts
const getById = async (sql: Sql, id: string) => { ... };
const update  = async (sql: Sql, id: string, input: UpdateInput) => { ... };

export const userService = { getById, update };
```

```ts
// services/password.service.ts
const hash   = async (password: string) => { ... };
const verify = async (password: string, stored: string) => { ... };

export const passwordService = { hash, verify };
```

### Rules

- One service module per domain, exported as a single object — same shape as repos.
- Method names omit the domain noun the namespace already implies: `userService.getById`, not `userService.getUserById`. `passwordService.hash`, not `passwordService.hashPassword`. `authService.validateToken` is fine because the namespace is "auth", not "token".
- Private helpers stay top-level `const` in the file — never on the exported object.
- Services may import from other services and from repos; they MUST NOT import from controllers, routes, or middleware.
- Services receive `sql` as a parameter when they need DB access — never reach for `c.get('db')` from inside a service. Pass the Hono `Context` only when the service genuinely needs request-scoped data (headers, env, `executionCtx`).
- Re-exporting unrelated symbols from a service file (e.g. `export { AuthMethod }` from `auth.service.ts`) is forbidden — import enums and types from where they actually live.

## IDs

- Use `BIGINT` snowflake IDs for all primary keys — never `SERIAL`, `BIGSERIAL`, `UUID`, or auto-increment
- Generate IDs in application code via `snowflake()` from `packages/core/src/snowflake.ts`
- ID generation lives in the repository's `create` method
- `WORKER_ID` is set per container via env var
- IDs are `string` in TypeScript — Postgres `BIGINT` comes back as string from the driver
- Foreign key columns that reference snowflake IDs are also `BIGINT` / `string`

## Timestamps

- Always `TIMESTAMPTZ` in Postgres, never `TIMESTAMP`
- Every table has `created_at` and `updated_at` columns
- `created_at` uses `DEFAULT NOW()` — application code never sets it
- `updated_at` is maintained by the `set_updated_at()` trigger — application code never sets it
- Send ISO 8601 strings over the wire (`.toISOString()`)
- Client formats timestamps for display in user's local timezone

## Errors

`ApiError` extends Hono's `HTTPException`, so `app.onError` catches it natively. The `isOperational` flag is what distinguishes "expected 4xx, log and move on" from "unexpected, page Sentry" — the message text is never sniffed.

```ts
// lib/api-error.ts
import { HTTPException } from 'hono/http-exception';
import type { ContentfulStatusCode } from 'hono/utils/http-status';

// Extends HTTPException so it flows through Hono's onError pipeline with
// no extra wiring. The `code` is a stable machine-readable string the
// client maps to UX strings; the HTTP status is what the response uses.
// `isOperational` exists so the error handler can route 4xx noise away
// from Sentry without sniffing message text.
export class ApiError extends HTTPException {
    public readonly code: string;
    public readonly isOperational: boolean;

    private constructor(
        status: ContentfulStatusCode,
        code: string,
        isOperational: boolean,
    ) {
        super(status, { message: code });
        this.code = code;
        this.isOperational = isOperational;
    }

    static badRequest = (code: string) => new ApiError(400, code, true);
    static unauthorized = (code: string) => new ApiError(401, code, true);
    static forbidden = (code: string) => new ApiError(403, code, true);
    static notFound = (code: string) => new ApiError(404, code, true);
    static conflict = (code: string) => new ApiError(409, code, true);
    static tooMany = (code: string) => new ApiError(429, code, true);
    static internal = (code: string) => new ApiError(500, code, false);
}
```

```ts
// app.ts (excerpt)
import { ApiError } from '@/lib/api-error';
import { reportToSentry } from '@/lib/report-to-sentry';

// Single onError for the whole app. Operational ApiErrors render their
// code; everything else is treated as an unexpected internal error and
// gets routed to Sentry by reportToSentry.
app.onError((err, c) => {
    reportToSentry(err, c);
    if (err instanceof ApiError)
        return c.json({ error: { code: err.code } }, err.status);
    return c.json({ error: { code: 'internal' } }, 500);
});

// Single notFound for unknown routes — never add per-route 404s.
app.notFound((c) => c.json({ error: { code: 'not_found' } }, 404));
```

### Rules

- Throw `ApiError.badRequest()`, `ApiError.notFound()`, etc — never call `c.json(...)` directly for errors
- Never catch errors in handlers — let `app.onError` handle them
- `ApiError.internal()` is for unexpected errors — sets `isOperational: false` so the handler logs/alerts
- 404 for unknown routes is handled by `app.notFound` — don't add per-route 404s

## Asset Storage

- Store only the content hash in the database — never the full URL
- Clients construct CDN URLs from a known base + hash
- Hash is content-addressable (SHA-256, first 16 chars) so identical uploads dedupe
- Set `Cache-Control: public, max-age=31536000, immutable` on uploads
- Strip EXIF, convert to webp/avif, generate size variants on upload

## Event Publishing

- Never publish events directly from application code — use `outboxRepo.publish()`
- Outbox writes happen inside `DbManager.runInTransaction()` alongside the data change
- Workers subscribe via Postgres `LISTEN/NOTIFY` — no constant polling
- Always include a 30-second fallback poll as a safety net
- Downstream consumers must be idempotent — duplicates are possible

## Environment Variables

Workers don't have `process.env`. Bindings (secrets, KV namespaces, Durable Object stubs, the database URL) are declared in `wrangler.toml` and arrive as the second argument to the `fetch` handler, which Hono exposes as `c.env`. The shape is typed once on `AppEnv['Bindings']`.

```ts
// types/app-env.ts
import type { Session } from '@/types/session';
import type { User } from '@/types/user';

export type AppEnv = {
    Bindings: {
        DATABASE_URL: string;
        TOKEN_SECRET: string;
        CLIENT_URL: string;
        SENTRY_DSN: string | null;
        SENTRY_RELEASE: string;
        // KV / Durable Objects / R2 / Hyperdrive bindings go here too
    };
    Variables: {
        session: Session;
        user: User;
        requestId: string;
    };
};
```

Validate the bindings on first use rather than at module load (Workers don't run code outside a request). A small helper in `env.ts` parses with Zod the first time it's called and caches the result:

```ts
// env.ts
import { z } from 'zod';
import type { AppEnv } from '@/types/app-env';

const EnvSchema = z.object({
    DATABASE_URL: z.string().url(),
    TOKEN_SECRET: z.string().min(32),
    CLIENT_URL: z.string().url(),
    SENTRY_DSN: z.string().url().nullable(),
    SENTRY_RELEASE: z.string(),
});

let cached: z.infer<typeof EnvSchema> | null = null;

// Parse once per isolate. The same isolate handles many requests, so
// repeated parsing is wasted work — but the cache lives only as long
// as the isolate, so a config change ships with the next deploy
// without manual invalidation.
export const validateEnv = (bindings: AppEnv['Bindings']) => {
    if (cached) return cached;
    cached = EnvSchema.parse(bindings);
    return cached;
};
```

### Rules

- Never read `process.env` — it doesn't exist on Workers
- Bindings are declared in `wrangler.toml` and typed on `AppEnv['Bindings']`
- Secrets are set via `wrangler secret put` — never committed to `wrangler.toml`
- Use `validateEnv(c.env)` at the start of any handler that consumes bindings — it caches per isolate so the cost amortizes
- Add new bindings to `AppEnv['Bindings']` and `EnvSchema` in the same change — both are sources of truth, the type is for compile-time, the schema is for runtime

## Request Lifecycle

Workers have no long-lived process to shut down — each request runs in an isolate that may be reused or discarded by the runtime. So the "register a SIGTERM handler, drain connections" pattern from Node servers doesn't apply. The equivalent concern on Workers is **work that needs to outlive the response** — log shipping, audit writes, pool cleanup, cache warming.

Use `c.executionCtx.waitUntil(promise)` for any work that should run after the response is sent but shouldn't block the user. The runtime keeps the isolate alive until the promise settles, up to the per-plan time budget.

```ts
// Closing a transaction's pool — the user shouldn't wait for the
// websocket teardown to read their response.
ctx.waitUntil(pool.end());

// Async audit log — fire-and-forget, but the runtime won't kill the
// isolate before the write lands.
ctx.waitUntil(auditRepo.recordEvent({ kind: 'login', userId }));
```

### Rules

- No `process.on('SIGTERM')` — Workers have no signals
- Anything that should outlive the response goes through `c.executionCtx.waitUntil`, never a bare `void promise`
- `Pool.end()` always runs through `waitUntil` so the response isn't held by the WebSocket teardown
- Background work (audit writes, cache warming, telemetry) goes through `waitUntil` — never `setTimeout`, `setInterval`, or fire-and-forget promises
- The CPU time budget is per-request (50ms free / 30s paid). `waitUntil` work counts against it. Long-running jobs belong in a Queue consumer or scheduled Worker, not a request handler.

## Retries

- Wrap flaky external calls with `withRetry()` at the module level
- Define resilient versions once — never inline retry loops at call sites
- Use `shouldRetry` to skip non-transient errors (4xx except 429)
- Default backoff is fine — only override `attempts`/`baseDelay` for known patterns

## Health Checks

- `/health` must verify every critical dependency, not just return 200
- Add new dependencies to the `checks` array in `health.ts`
- Health checks run in parallel via `Promise.all`
- Return 503 (not 500) on failure so load balancers route away

## API Design

- Return 4xx for client errors via `ApiError`, not custom status codes
- Response envelopes for errors only — successful responses return the resource directly
- All JSON over the wire uses `snake_case` field names
- Validate request bodies with `zValidator('json', schema)` from `@hono/zod-validator`; use `c.req.valid('json')` to read the parsed result

### Resource-Oriented Endpoints

Every resource is directly addressable by its own ID. Nest routes **only when the parent is required context** for the operation — not just because a hierarchy exists in the data.

**Hard rule: paths never drill past two resources.** A URL has at most one parent and one child segment. This is the Discord-style API shape — fetching a message in a guild channel is `GET /channels/{channel.id}/messages/{message.id}`, not `GET /guilds/{guild.id}/channels/{channel.id}/messages/{message.id}`. The guild context is irrelevant to "give me this message"; the channel ID alone is enough to disambiguate, and adding a parent on top adds an opportunity for the IDs to disagree (what should the server do if `guild.id` and `channel.id` don't match?). Skip the parent.

The Discord-shape examples we follow:

```
# 2 resources max — channel as parent, message as child
GET    /channels/{channel.id}/messages/{message.id}
DELETE /channels/{channel.id}/messages/{message.id}
POST   /channels/{channel.id}/messages

# 1 resource — direct read/update by id
GET    /channels/{channel.id}
PATCH  /channels/{channel.id}
GET    /users/{user.id}

# Listing children of a parent — still 2 levels
GET    /channels/{channel.id}/messages
GET    /guilds/{guild.id}/channels
```

Anything that needs three would be wrong here:

```
# BAD — guild adds nothing the server doesn't already get from channel.id
GET /guilds/{guild.id}/channels/{channel.id}/messages/{message.id}

# GOOD — drop the parent, keep the operation clean
GET /channels/{channel.id}/messages/{message.id}
```

The test: **does the outermost parent ID add information the server actually needs?** If the inner resource's own ID is sufficient, the parent is decoration — drop it.

Use query params for filtering — not path segments, not separate endpoints:

```
GET /messages?channel_id=abc&author_id=xyz
GET /channels?guild_id=123&type=text
```

### Nullable and Optional Fields

Resource fields use a consistent convention to distinguish between nullable and optional:

| Field             | Type      | Meaning                                      |
| ----------------- | --------- | -------------------------------------------- |
| `name`            | `string`  | Always present, never null                   |
| `override_hours?` | `number`  | May be omitted from the response entirely    |
| `notes`           | `?string` | Always present, but may be null              |
| `override_rate?`  | `?number` | May be omitted, and when present may be null |

In TypeScript types, this maps directly:

```ts
type Item = {
    name: string; // required, non-null
    override_hours?: number; // optional
    notes: string | null; // required, nullable
    override_rate?: number | null; // optional and nullable
};
```

### PATCH Semantics

Use PATCH for partial updates. The three states of a field in a PATCH body:

- **Omitted** — field is untouched, server ignores it
- **Value provided** — field is updated to the new value
- **`null` provided** — field is explicitly cleared (useful for removing overrides)

Never require the client to send the full resource to change one field.

## Password Hashing

User passwords are hashed with **scrypt** via `@noble/hashes`. The whole password lifecycle (hash on create, verify on login, transparent re-hash when the cost floor moves) lives in `password.service.ts`. No other module imports the scrypt primitive directly.

### Why scrypt

Scrypt is memory-hard — each hash operation requires a chunk of RAM, not just CPU cycles, which makes GPU and ASIC attacks dramatically more expensive than bcrypt or PBKDF2 (neither of which is memory-hard). `@noble/hashes` is pure-JS, zero-dependency, audited, and runs on Workers without WASM or native bindings. Single-call API, no format string to roll yourself.

### Stored format

The stored hash carries its own parameters so the cost floor can be raised over time without a flag-day migration:

```
scrypt$<N>$<r>$<p>$<base64url(salt)>$<base64url(hash)>
```

Old hashes verify at their original parameters; new hashes write at the current parameters; successful logins transparently re-hash when the stored parameters are below the current floor. Same migration story as bcrypt's cost factor, just spelled out in the format.

### Implementation

```ts
// services/password.service.ts
import { scryptAsync } from '@noble/hashes/scrypt';
import { base64urlEncode, base64urlDecode } from '@/lib/base64url';

// OWASP-recommended scrypt params. N is the only knob to tune over
// time — raise it as hardware speeds up. r=8 and p=1 are the standard
// values and shouldn't move without a specific reason. dkLen=32
// matches the SHA-256 output size and is the conventional length.
const CURRENT_PARAMS = { N: 2 ** 17, r: 8, p: 1, dkLen: 32 } as const;
const SALT_LENGTH = 16;

type StoredHash = {
    N: number;
    r: number;
    p: number;
    salt: Uint8Array;
    hash: Uint8Array;
};

export const hashPassword = async (password: string): Promise<string> => {
    const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
    const hash = await scryptAsync(password, salt, CURRENT_PARAMS);
    const { N, r, p } = CURRENT_PARAMS;
    return `scrypt$${N}$${r}$${p}$${base64urlEncode(salt)}$${base64urlEncode(hash)}`;
};

// Returns ok=false for any failure mode — parse error, format
// mismatch, hash mismatch. Callers never branch on the failure
// reason; the public-facing error is always "invalid email or
// password." needsRehash flags when the stored params are below
// the current floor so the caller can re-hash on successful login.
export const verifyPassword = async (
    password: string,
    stored: string,
): Promise<{ ok: boolean; needsRehash: boolean }> => {
    const parsed = parseStoredHash(stored);
    if (!parsed) return { ok: false, needsRehash: false };
    const candidate = await scryptAsync(password, parsed.salt, {
        N: parsed.N,
        r: parsed.r,
        p: parsed.p,
        dkLen: parsed.hash.length,
    });
    return {
        ok: constantTimeEqual(candidate, parsed.hash),
        needsRehash: parsed.N < CURRENT_PARAMS.N,
    };
};

const parseStoredHash = (stored: string): StoredHash | null => {
    const parts = stored.split('$');
    if (parts.length !== 6) return null;
    if (parts[0] !== 'scrypt') return null;
    const N = Number(parts[1]);
    const r = Number(parts[2]);
    const p = Number(parts[3]);
    if (!Number.isInteger(N) || !Number.isInteger(r) || !Number.isInteger(p))
        return null;
    return {
        N,
        r,
        p,
        salt: base64urlDecode(parts[4]),
        hash: base64urlDecode(parts[5]),
    };
};

// Constant-time compare — XOR each byte and OR into an accumulator.
// Equal arrays produce diff=0; any mismatched byte sets at least one
// bit. The length check is a fast reject; inputs of different lengths
// can never be equal regardless.
const constantTimeEqual = (a: Uint8Array, b: Uint8Array): boolean => {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
    return diff === 0;
};
```

### Login flow

When `verifyPassword` returns `needsRehash: true`, re-hash and update the user row inside the same transaction that mints the session. The user paid the verification cost on this request anyway; the second hash is amortized into the same login.

```ts
// inside login.controller.ts
const result = await verifyPassword(body.password, user.password_hash);
if (!result.ok) throw ApiError.unauthorized('invalid_credentials');

await DbManager.runInTransaction(
    c.env.DATABASE_URL,
    c.executionCtx,
    async (tx) => {
        if (result.needsRehash) {
            const fresh = await hashPassword(body.password);
            await tx`UPDATE users SET password_hash = ${fresh} WHERE id = ${user.id}`;
        }
        // ... mint session, write audit event, etc.
    },
);
```

### Rules

- All password hashing and verification goes through `password.service.ts` — no other module imports `@noble/hashes/scrypt`
- `CURRENT_PARAMS` is the single source of truth for hashing cost. Raising N is the only routine tuning — `r` and `p` stay at the standard values
- The stored-hash format is versioned by the `scrypt$` prefix. If the algorithm ever changes (Argon2id, etc), the prefix changes too and `verifyPassword` dispatches by prefix — never silently parse a non-`scrypt$` hash as scrypt
- `needsRehash` re-hashing is amortized into the login transaction — never as a separate request, never via `waitUntil`. A re-hash failure should fail the login rather than silently leaving the user on stale parameters
- Never log the password, the salt, the derived hash, or the stored string. The constant-time compare is the only place the candidate hash exists at all
- Memory usage is ~128MB per hash at the current parameters. Workers caps total memory at 128MB per request — never run multiple `hashPassword` / `verifyPassword` calls in parallel in one request

## Email Token Flows

Org invitations and password resets share the same shape: an unauthenticated caller gets a one-time URL by email, clicks it, and completes a sensitive action. Follow this pattern for any new flow of the same shape — mirror `invitation.service.ts` / `password-reset.service.ts`.

- Raw token is generated via `crypto.getRandomValues(new Uint8Array(32))` and base64url-encoded — Web Crypto, no `node:crypto`
- Only the SHA-256 hash of `rawToken` is stored. The hash is computed via `crypto.subtle.digest('SHA-256', ...)` and hex-encoded — raw token lives in the email and URL, never the DB
- Short expiry — pick the shortest the UX tolerates (1 hour for password resets, 7 days for invitations)
- Single-use — stamp `used_at` / `accepted_at` on consumption, and guard the live set with a partial unique index (`WHERE used_at IS NULL`)
- Request endpoints must not leak account existence — always return 200 whether or not the email matches
- Rate-limit request and confirm separately — aggressive on request (abuse/spam), looser on confirm (typos)
- Build URLs from `CLIENT_URL` + fixed path + `?token=...` — never hard-code the origin
- Send through `mailer.service` — it falls back to `console.warn` when `RESEND_API_KEY` is unset so local dev works without Resend
- Wrap the confirm handler in `DbManager.runInTransaction` — the state change, the `used_at` stamp, and any session minting must all land together
- For password-change flows, call `authRepo.revokeAllUserSessionsFor(userId)` inside the confirm transaction so every other live session is forced to re-auth
- Flip `users.verified = TRUE` on successful completion — the email round-trip proves ownership
- Record an `audit_events` row for request, success, and failure — these endpoints are high-value for abuse signals

## Hono App Setup

The app is a single typed `Hono<AppEnv>` instance assembled in `app.ts`. The Workers entrypoint (`index.ts`) imports it and exports a default object with a `fetch` method — that's the entire integration. There is no body-parser middleware to order around, no Lambda adapter, no `serverless-http` shim — Hono parses bodies on demand via `c.req.json()` / `c.req.text()` / `c.req.parseBody()`, so webhook routes that need a raw body just call `c.req.text()` without any global middleware reordering.

```ts
// app.ts
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { compress } from 'hono/compress';
import { requestId } from 'hono/request-id';
import { ApiError } from '@/lib/api-error';
import { reportToSentry } from '@/lib/report-to-sentry';
import { v1 } from '@/v1';
import type { AppEnv } from '@/types/app-env';

export const app = new Hono<AppEnv>();

// Middleware order is intentional. requestId first so every downstream
// log line and Sentry event can correlate; cors next because preflights
// shouldn't pay for compression; compress last among generic middleware
// so it sees the final response body.
app.use('*', requestId());
app.use('*', (c, next) =>
    cors({
        origin: c.env.CLIENT_URL,
        credentials: true,
        allowHeaders: [
            'authorization',
            'content-type',
            'x-client-name',
            'x-client-version',
            'x-device-name',
        ],
    })(c, next),
);
app.use('*', compress());

app.route('/v1', v1);

// Single notFound and onError for the whole tree. Per-route 404 / error
// handling is forbidden — it scatters the error contract.
app.notFound((c) => c.json({ error: { code: 'not_found' } }, 404));
app.onError((err, c) => {
    reportToSentry(err, c);
    if (err instanceof ApiError)
        return c.json({ error: { code: err.code } }, err.status);
    return c.json({ error: { code: 'internal' } }, 500);
});
```

```ts
// index.ts (Workers entrypoint)
import * as Sentry from '@sentry/cloudflare';
import { app } from './app';
import type { AppEnv } from '@/types/app-env';

// Workers' default export is an object with a `fetch` method. Hono's
// app IS that fetch handler — we re-export it through Sentry's wrapper
// when the DSN is configured, otherwise pass it through unchanged.
// The unwrapped path stays valid for self-hosted / no-Sentry deploys.
const handler = {
    fetch: app.fetch,
} satisfies ExportedHandler<AppEnv['Bindings']>;

export default {
    fetch: (req: Request, env: AppEnv['Bindings'], ctx: ExecutionContext) => {
        if (!env.SENTRY_DSN) return handler.fetch(req, env, ctx);
        return Sentry.withSentry(
            () => ({
                dsn: env.SENTRY_DSN!,
                release: env.SENTRY_RELEASE,
                environment: 'production',
                tracesSampleRate: 0.1,
                sendDefaultPii: false,
            }),
            handler,
        ).fetch(req, env, ctx);
    },
};
```

### Rules

- The Workers entrypoint is `index.ts` — it imports `app` from `app.ts` and exports a default object with a `fetch` method
- Middleware order: `requestId` → `cors` → `compress` → routes → `notFound` → `onError`
- No body-parser middleware — Hono parses on demand. Webhook routes call `c.req.text()` for the raw body
- Context variables (`session`, `user`, `requestId`) are typed on `AppEnv['Variables']` — never via `Express.Request` augmentation or `.d.ts` shims
- Bindings (secrets, KV, DOs) are typed on `AppEnv['Bindings']` and accessed as `c.env.*` — never `process.env`
- Every router file exports a `Hono<AppEnv>` instance and is mounted with `parent.route('/path', child)` — never `parent.use('/path', ...)` for sub-apps

---

# Authentication & Authorization

## Authentication

Bearer-token auth with the token stored client-side and sent on every request. We deliberately do **not** use httpOnly session cookies — the same token authenticates web (localStorage), iOS/Android (Keychain/Keystore), Electron (`safeStorage`), and the WebSocket gateway. One auth model, every surface. The cost is that XSS in the browser would expose a token, so the defenses (CSP, content sanitization, short-ish TTLs, server-side revocation) live below.

### Token Format

Three base64url segments separated by dots:

```
<base64url(user_id)>.<base64url(issued_at_seconds)>.<hmac_sig>
```

Example: `MTk4NjIyNDgzNDcxOTI1MjQ4.aFp2qA.k7Hx9mPq2vRtY3wL8nB4...`

| Segment     | Contents                                    | Purpose                                                                     |
| ----------- | ------------------------------------------- | --------------------------------------------------------------------------- |
| `user_id`   | snowflake user ID, base64url-encoded        | Quick user lookup; not secret                                               |
| `issued_at` | unix seconds at issuance, base64url-encoded | Lets us cheaply reject tokens older than the cutoff without a DB hit        |
| `hmac_sig`  | HMAC-SHA256 of `${user_id}.${issued_at}`    | Forgery proof — only the server with `TOKEN_SECRET` can produce a valid sig |

The token is **opaque** to the client. Never parse segments on the frontend — treat it as a blob.

### Token Generation

All token crypto uses the **Web Crypto API** (`crypto.subtle`) — native on Workers, available on Node 21+, and runtime-portable. No `node:crypto` imports anywhere in the auth path.

```ts
// services/auth.service.ts
import type { AppEnv } from '@/types/app-env';

// Module-level cache for the imported HMAC key. CryptoKey import is
// async and non-trivial cost; importing once per isolate amortizes
// across every request the isolate handles. The cache lives only as
// long as the isolate, so a TOKEN_SECRET rotation lands with the next
// deploy without manual invalidation.
let cachedKey: CryptoKey | null = null;
let cachedKeySource: string | null = null;

const getSigningKey = async (secret: string): Promise<CryptoKey> => {
    if (cachedKey && cachedKeySource === secret) return cachedKey;
    const key = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign', 'verify'],
    );
    cachedKey = key;
    cachedKeySource = secret;
    return key;
};

// base64url encoder/decoder. Web Crypto returns ArrayBuffer; the wire
// format wants base64url. btoa works on Latin-1 strings, so we round
// through char codes — slow on huge inputs, fine for token-sized blobs.
const base64urlEncode = (data: ArrayBuffer | Uint8Array): string => {
    const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary)
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
};

const base64urlDecode = (input: string): Uint8Array => {
    const padLength = (4 - (input.length % 4)) % 4;
    const padded = (input + '='.repeat(padLength))
        .replace(/-/g, '+')
        .replace(/_/g, '/');
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
};

// Three-segment token. The HMAC over the first two segments makes the
// token unforgeable without TOKEN_SECRET; the DB row backing the hash
// is what actually authorizes the request.
const buildToken = async (userId: string, secret: string): Promise<string> => {
    const encoder = new TextEncoder();
    const encodedId = base64urlEncode(encoder.encode(userId));
    const issuedAt = Math.floor(Date.now() / 1000).toString();
    const encodedIssuedAt = base64urlEncode(encoder.encode(issuedAt));
    const payload = `${encodedId}.${encodedIssuedAt}`;
    const key = await getSigningKey(secret);
    const signature = await crypto.subtle.sign(
        'HMAC',
        key,
        encoder.encode(payload),
    );
    return `${payload}.${base64urlEncode(signature)}`;
};

// Keyed hash so a leaked sessions table alone can't be used to brute-force
// any token — the attacker also needs TOKEN_SECRET. HMAC-SHA256 is correct
// here (not bcrypt/argon2): the token already has full 256-bit entropy,
// and this hash runs on every authenticated request, so it has to be
// fast. Hex-encoded to match the fixed-width TEXT column on the DB.
const hashToken = async (token: string, secret: string): Promise<string> => {
    const key = await getSigningKey(secret);
    const signature = await crypto.subtle.sign(
        'HMAC',
        key,
        new TextEncoder().encode(token),
    );
    return Array.from(new Uint8Array(signature))
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('');
};
```

### Sessions Table

```sql
CREATE TABLE sessions (
    id                BIGINT       PRIMARY KEY,
    user_id           BIGINT       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash        TEXT         NOT NULL UNIQUE,
    token_type        INTEGER      NOT NULL,        -- TokenType enum
    auth_method       INTEGER      NOT NULL,        -- AuthMethod enum
    scopes            TEXT[],                       -- only set for BEARER tokens

    -- server-derived: parsed from request, source of truth for security
    user_agent        TEXT,
    ip_address        INET,
    country_code      TEXT,
    device_type       INTEGER      NOT NULL,
    browser_name      TEXT,
    browser_version   TEXT,
    os_name           TEXT,
    os_version        TEXT,

    -- client-supplied: for display only, never trusted for auth decisions
    client_name       TEXT,
    client_version    TEXT,
    device_name       TEXT,

    expires_at        TIMESTAMPTZ  NOT NULL,
    revoked_at        TIMESTAMPTZ,
    last_seen_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX sessions_user_id_idx ON sessions (user_id) WHERE revoked_at IS NULL;
```

- `id` is a snowflake — never use the hash as the PK
- `token_hash` is `UNIQUE` — that's the lookup index, every authenticated request hits it
- `token_type` distinguishes user / bot / bearer sessions; route access checks read this
- `scopes` is non-null only for bearer tokens — the OAuth scopes the token was issued with
- `revoked_at` (nullable timestamptz) instead of `is_revoked` boolean — same query shape, plus you get _when_ for free
- Partial index on `user_id WHERE revoked_at IS NULL` keeps "list active sessions for user" fast
- `user_agent` is kept raw alongside the parsed fields so we can re-parse historical sessions if the parser improves or a new browser ships
- Server-derived columns are filled by the request middleware and trusted; client-supplied columns are display-only and must never gate authorization

### Enums

```ts
// types/token-type.ts
export const TokenType = {
    USER: 0, // logged-in human, full surface
    BOT: 1, // application acting as a bot, server-side
    BEARER: 2, // 3rd-party OAuth app on behalf of a user
} as const;
export type TokenType = (typeof TokenType)[keyof typeof TokenType];

// Account lifecycle. Captured by independent timestamp columns on the
// users table — `verified_at`, `suspended_until`, `disabled_at`,
// `deleted_at` — rather than a single state enum. Timestamps preserve
// the *when* for free, compose (a verified user can be soft-deleted
// without losing the verification record), and let "active" be a
// derived check rather than a stored value:
//
//   isUserActive(u) =
//     u.verified_at !== null
//     && u.deleted_at === null
//     && u.disabled_at === null
//     && (u.suspended_until === null || u.suspended_until < NOW())
//
// Helper lives in user.repo.ts; requireActiveAccount middleware wraps
// it. New lifecycle facts (banned_at, frozen_at, etc.) get a new
// timestamp column rather than expanding an enum.

// types/auth-method.ts
export const AuthMethod = {
    PASSWORD: 0,
    SSO: 1,
    PASSKEY: 2,
} as const;
export type AuthMethod = (typeof AuthMethod)[keyof typeof AuthMethod];

// types/device-type.ts
export const DeviceType = {
    WEB: 0,
    IOS: 1,
    ANDROID: 2,
    DESKTOP: 3,
    UNKNOWN: 4,
} as const;
export type DeviceType = (typeof DeviceType)[keyof typeof DeviceType];

export const DEVICE_TYPE_ITEMS = [
    { value: DeviceType.WEB, label: 'Web', icon: 'globe' },
    { value: DeviceType.IOS, label: 'iOS', icon: 'smartphone' },
    { value: DeviceType.ANDROID, label: 'Android', icon: 'smartphone' },
    { value: DeviceType.DESKTOP, label: 'Desktop', icon: 'monitor' },
    { value: DeviceType.UNKNOWN, label: 'Unknown', icon: 'help-circle' },
] as const;

// types/oauth-scope.ts
// Strings (not integers) because they're sent over the wire in OAuth
// authorization URLs and have to match the spec exactly.
export const OAuthScope = {
    IDENTIFY: 'identify',
    EMAIL: 'email',
    GUILDS: 'guilds',
    GUILDS_JOIN: 'guilds.join',
    GDM_JOIN: 'gdm.join',
    CONNECTIONS: 'connections',
    MESSAGES_READ: 'messages.read',
    BOT: 'bot',
    APPLICATIONS_COMMANDS: 'applications.commands',
} as const;
export type OAuthScope = (typeof OAuthScope)[keyof typeof OAuthScope];
```

### Client Identification Headers

Every authenticated client identifies itself on every request via three headers. These are display-only — the server records them but never makes auth decisions based on them.

| Header             | Example        | Source                                        |
| ------------------ | -------------- | --------------------------------------------- |
| `X-Client-Name`    | `discord-ios`  | Hard-coded per build target                   |
| `X-Client-Version` | `2.4.1`        | Build version / bundle version                |
| `X-Device-Name`    | `Sam's iPhone` | OS-provided device name (Keychain / Keystore) |

Web clients set these from `import.meta.env` at build time. Native clients set them once at the HTTP client layer. `X-Device-Name` is omitted on web (browsers don't expose a meaningful device name).

### Device Parsing

The User-Agent string is parsed once and the result stored alongside the raw UA. Single helper, pure function, easy to test.

```ts
// lib/parse-device.ts
import { UAParser, type IResult } from 'ua-parser-js';
import { DeviceType } from '@/types/device-type';

type ParsedDevice = {
    deviceType: DeviceType;
    browserName: string | null;
    browserVersion: string | null;
    osName: string | null;
    osVersion: string | null;
};

// Translates a User-Agent + client name into our normalized device fields.
// Pure function — no DB, no logging — so it stays trivial to test.
export const parseDevice = (
    userAgent: string | null,
    clientName: string | null,
): ParsedDevice => {
    if (!userAgent) return emptyDevice();
    const parsed = new UAParser(userAgent).getResult();
    return {
        deviceType: inferDeviceType(parsed, clientName),
        browserName: parsed.browser.name ?? null,
        browserVersion: parsed.browser.version ?? null,
        osName: parsed.os.name ?? null,
        osVersion: parsed.os.version ?? null,
    };
};

// Trust the client-declared name first (native apps know what they are),
// fall back to UA-sniffed OS, and use the presence of a browser name as
// the last signal that this is a web client at all.
const inferDeviceType = (
    parsed: IResult,
    clientName: string | null,
): DeviceType => {
    if (clientName?.includes('ios')) return DeviceType.IOS;
    if (clientName?.includes('android')) return DeviceType.ANDROID;
    if (clientName?.includes('desktop')) return DeviceType.DESKTOP;
    if (parsed.os.name === 'iOS') return DeviceType.IOS;
    if (parsed.os.name === 'Android') return DeviceType.ANDROID;
    if (parsed.browser.name) return DeviceType.WEB;
    return DeviceType.UNKNOWN;
};

const emptyDevice = (): ParsedDevice => ({
    deviceType: DeviceType.UNKNOWN,
    browserName: null,
    browserVersion: null,
    osName: null,
    osVersion: null,
});
```

### Request Context

A small helper extracts every per-request field auth cares about, in one pass. Keeps handlers and the auth service free of header-poking.

```ts
// lib/request-context.ts
import type { Context } from 'hono';
import type { AppEnv } from '@/types/app-env';

export type RequestContext = {
    userAgent: string | null;
    ipAddress: string | null;
    countryCode: string | null;
    clientName: string | null;
    clientVersion: string | null;
    deviceName: string | null;
};

// Pulls every per-request field the auth flow records. On Cloudflare
// Workers, `cf-connecting-ip` is set by the edge and is authoritative —
// clients can't spoof it because Cloudflare strips and rewrites the
// header on every request. `cf-ipcountry` is set the same way.
// `x-forwarded-for` is kept as a fallback for non-Workers runtimes
// (local dev behind a proxy) but should never be trusted in prod.
export const extractRequestContext = (c: Context<AppEnv>): RequestContext => ({
    userAgent: c.req.header('user-agent') ?? null,
    ipAddress:
        c.req.header('cf-connecting-ip') ??
        c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ??
        null,
    countryCode: c.req.header('cf-ipcountry') ?? null,
    clientName: c.req.header('x-client-name')?.toLowerCase() ?? null,
    clientVersion: c.req.header('x-client-version') ?? null,
    deviceName: c.req.header('x-device-name') ?? null,
});
```

### Repository

All SQL lives in `auth.repo.ts`. The service does the crypto, the repo does the writes.

```ts
// repositories/auth.repo.ts
type InsertSessionParams = {
    id: string;
    userId: string;
    tokenHash: string;
    tokenType: TokenType;
    scopes: OAuthScope[] | null;
    expiresAt: Date;
    authMethod: AuthMethod;
    userAgent: string | null;
    ipAddress: string | null;
    countryCode: string | null;
    deviceType: DeviceType;
    browserName: string | null;
    browserVersion: string | null;
    osName: string | null;
    osVersion: string | null;
    clientName: string | null;
    clientVersion: string | null;
    deviceName: string | null;
};

export const authRepo = {
    insertSession: async (params: InsertSessionParams) => {
        const db = DbManager.getInstance();
        await db`
            INSERT INTO sessions
                (id, user_id, token_hash, token_type, scopes, expires_at, auth_method,
                 user_agent, ip_address, country_code,
                 device_type, browser_name, browser_version, os_name, os_version,
                 client_name, client_version, device_name)
            VALUES
                (${params.id}, ${params.userId}, ${params.tokenHash},
                 ${params.tokenType}, ${params.scopes}, ${params.expiresAt},
                 ${params.authMethod},
                 ${params.userAgent}, ${params.ipAddress}, ${params.countryCode},
                 ${params.deviceType}, ${params.browserName}, ${params.browserVersion},
                 ${params.osName}, ${params.osVersion},
                 ${params.clientName}, ${params.clientVersion}, ${params.deviceName})
        `;
    },

    revokeAllUserSessionsFor: async (userId: string) => {
        const db = DbManager.getInstance();
        await db`
            UPDATE sessions
            SET revoked_at = NOW()
            WHERE user_id = ${userId}
              AND token_type = ${TokenType.USER}
              AND revoked_at IS NULL
        `;
    },

    // Filters happen in SQL so we never load a stale or revoked row into
    // the service layer. Returns null for "no usable session" — callers
    // never have to check expiry or revocation themselves.
    findActiveByTokenHash: async (tokenHash: string) => {
        const db = DbManager.getInstance();
        const [session] = await db`
            SELECT id, user_id, token_type, scopes
            FROM sessions
            WHERE token_hash = ${tokenHash}
              AND revoked_at IS NULL
              AND expires_at > NOW()
        `;
        return session ?? null;
    },

    // Debounced via last_seen_at < NOW() - 60s so a request-spamming
    // client doesn't generate a write per request to the same row.
    touchLastSeen: async (id: string) => {
        const db = DbManager.getInstance();
        await db`
            UPDATE sessions
            SET last_seen_at = NOW()
            WHERE id = ${id}
              AND last_seen_at < NOW() - INTERVAL '60 seconds'
        `;
    },

    listActiveForUser: async (userId: string) => {
        const db = DbManager.getInstance();
        return db`
            SELECT id, device_type, browser_name, os_name, os_version,
                   client_name, device_name, country_code, last_seen_at, created_at
            FROM sessions
            WHERE user_id = ${userId} AND revoked_at IS NULL
            ORDER BY last_seen_at DESC
        `;
    },
};
```

### Creating a Session

The service is a thin orchestrator: extract context, parse device, build token, persist.

```ts
// services/auth.service.ts
import type { Context } from 'hono';
import type { AppEnv } from '@/types/app-env';

const SESSION_TTL_MS = 365 * 24 * 60 * 60 * 1000;

// Single-device policy for user sessions: minting a new user session
// revokes every other live USER session for that user. Bot and bearer
// tokens are NOT touched — bots run on servers and bearer tokens are
// issued per-OAuth-app, so revoking them on every login would break
// integrations. Caller wraps this in runInTransaction.
export const createUserSession = async (params: {
    userId: string;
    authMethod: AuthMethod;
    c: Context<AppEnv>;
}): Promise<string> => {
    const ctx = extractRequestContext(params.c);
    const device = parseDevice(ctx.userAgent, ctx.clientName);
    const token = await buildToken(params.userId, params.c.env.TOKEN_SECRET);

    await authRepo.revokeAllUserSessionsFor(params.userId);
    await authRepo.insertSession({
        id: snowflake(),
        userId: params.userId,
        tokenHash: await hashToken(token, params.c.env.TOKEN_SECRET),
        tokenType: TokenType.USER,
        scopes: null,
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
        authMethod: params.authMethod,
        userAgent: ctx.userAgent,
        ipAddress: ctx.ipAddress,
        countryCode: ctx.countryCode,
        deviceType: device.deviceType,
        browserName: device.browserName,
        browserVersion: device.browserVersion,
        osName: device.osName,
        osVersion: device.osVersion,
        clientName: ctx.clientName,
        clientVersion: ctx.clientVersion,
        deviceName: ctx.deviceName,
    });
    return token;
};
```

### Validating a Token

Order matters — cheap rejects before the DB hit. Expiry and revocation are filtered in SQL. `crypto.subtle.verify` is constant-time by spec, so no separate `timingSafeEqual` shim is needed.

```ts
// services/auth.service.ts

const verifySignature = async (
    token: string,
    secret: string,
): Promise<boolean> => {
    const segments = token.split('.');
    if (segments.length !== 3) return false;
    const [id, issuedAt, signature] = segments;
    const key = await getSigningKey(secret);
    const payload = new TextEncoder().encode(`${id}.${issuedAt}`);
    // crypto.subtle.verify is constant-time by spec — no manual
    // timingSafeEqual needed. Returns false rather than throwing when
    // the signature length is wrong, which is the behavior we want.
    return crypto.subtle.verify(
        'HMAC',
        key,
        base64urlDecode(signature),
        payload,
    );
};

export const validateToken = async (token: string, secret: string) => {
    if (!(await verifySignature(token, secret))) return null;
    const session = await authRepo.findActiveByTokenHash(
        await hashToken(token, secret),
    );
    if (!session) return null;
    // Fire and forget — last_seen updates shouldn't block the request,
    // and the repo debounces writes so this is cheap to call every time.
    // On Workers this should be wrapped in ctx.waitUntil at the call
    // site so the runtime keeps the isolate alive until the write lands.
    void authRepo.touchLastSeen(session.id);
    return session;
};
```

### Authorization Header

The header prefix tells the server which token type to expect:

| Token type     | Header                          |
| -------------- | ------------------------------- |
| User           | `Authorization: <token>`        |
| Bot            | `Authorization: Bot <token>`    |
| Bearer (OAuth) | `Authorization: Bearer <token>` |

The auth middleware parses the prefix, looks up the session, and requires that `session.token_type` matches the prefix. A user token sent with the `Bot` prefix is rejected as `unauthorized` — we don't normalize, we don't accept "the right token with the wrong prefix."

### Client-Side Storage

| Surface        | Storage                                                      |
| -------------- | ------------------------------------------------------------ |
| Web            | `localStorage` at key `auth_token`                           |
| iOS native     | Keychain                                                     |
| Android native | EncryptedSharedPreferences / Keystore                        |
| React Native   | `expo-secure-store` or `react-native-keychain`               |
| Electron       | `safeStorage` API (OS keychain) — never localStorage on disk |

Web localStorage is intentional, not an oversight. The token has to be readable by JS to attach it to fetch headers and the WebSocket `IDENTIFY` payload, and httpOnly cookies don't help us across the four other client surfaces. Defense lives in:

- Strict CSP (`script-src 'self'`, no `unsafe-inline`, no third-party scripts that aren't audited)
- Aggressive content sanitization on every render path that touches user-authored text — `dangerouslySetInnerHTML`, markdown renderers, link previews, embed cards
- Self-XSS console warning (the "paste in console for free Nitro" attack is the realistic threat)
- Server-side session revocation so a leaked token has a finite blast radius

### Self-XSS Warning

Every page logs a large warning to the browser console immediately on load:

```ts
// lib/console-warning.ts
// Targets social-engineering attacks where users are tricked into pasting
// attacker JS into the devtools console ("paste this for free Nitro").
// The warning is silly but it demonstrably reduces the success rate of
// these scams.
export const printConsoleWarning = (): void => {
    if (env.MODE !== 'production') return;
    console.log('%cSTOP!', 'color:red;font-size:48px;font-weight:bold;');
    console.log(
        '%cPasting code here can give attackers full access to your account. ' +
            'Do not paste anything you do not understand.',
        'font-size:16px;',
    );
};
```

### WebSocket Authentication

WebSockets cannot easily carry an `Authorization` header from the browser, so we use the **IDENTIFY pattern**: the connection opens unauthenticated, the client sends an `IDENTIFY` message as the first frame, and the server validates the token and binds the resulting user to the connection.

The gateway runs as a **separate deployment** from the HTTP API. Cloudflare Workers can host long-lived WebSocket connections only via Durable Objects (each DO instance is the addressable, stateful endpoint a socket binds to). If you'd rather not invest in DOs yet, run the gateway on any long-lived runtime — Fly, Railway, a small VPS — and let the HTTP API on Workers reach it via the gateway's public URL. Either way, the gateway shares the same `validateToken()` from `services/auth.service.ts` so token format stays consistent across surfaces.

```ts
// gateway/connection.ts
const IDENTIFY_TIMEOUT_MS = 10_000;

// Gateway handshake. Until IDENTIFY lands, the socket has no user —
// anything other than IDENTIFY is rejected, and an unidentified socket
// is dropped after 10 seconds. Once bound, the userId stays on the
// socket for the lifetime of the connection; we never re-validate the
// token per message, only on connect.
export const onConnection = (socket: WebSocket) => {
    const timeout = setTimeout(() => {
        socket.close(4008, 'identify_timeout');
    }, IDENTIFY_TIMEOUT_MS);

    socket.once('message', async (raw) => {
        clearTimeout(timeout);
        const message = parseGatewayMessage(raw);
        if (message?.op !== 'IDENTIFY') {
            socket.close(4001, 'expected_identify');
            return;
        }
        const session = await validateToken(message.token);
        if (!session) {
            socket.close(4004, 'authentication_failed');
            return;
        }
        bindSocketToUser(socket, session.user_id, session.id);
        attachMessageHandlers(socket);
        socket.send(JSON.stringify({ op: 'READY', user_id: session.user_id }));
    });
};
```

#### Close Codes

| Code | Meaning                                           |
| ---- | ------------------------------------------------- |
| 4001 | Expected IDENTIFY, got something else             |
| 4004 | Authentication failed — token invalid/revoked     |
| 4008 | IDENTIFY timeout — no first message in 10 seconds |
| 4009 | Session expired — close and force re-auth         |

Codes in the 4000–4999 range are dropped without reconnect-loops by well-behaved clients. The client library distinguishes "transient close, retry" (4008) from "credentials bad, refresh token first" (4004, 4009) from "permanent close, log the user out" (revoked session).

## Route Access

Authentication asks "is this a real token?" Route access asks the next question: **is this kind of caller allowed to call this kind of endpoint, in this account state?** This runs before any guild, channel, message, or member is loaded — a pure property of the caller and the route.

The four layers a request flows through:

```
1. Authentication       → is this a valid token at all?               (requireAuth)
2. Route access         → is this token-type allowed to call THIS endpoint? (this section)
3. Resource scope       → does this token cover the guild/channel?    (load-resource middleware)
4. Resource permission  → does the user have MANAGE_MESSAGES here?    (requirePermission, see Resource Permissions)
```

Layer 2 catches the categorical mismatches — bot tokens hitting user-only routes, bearer tokens missing the right OAuth scope, suspended users hitting anything other than safety-hub. None of these need a DB lookup of the resource.

### What Layer 2 Catches

Concrete cases — every one of these rejects the request before any guild, channel, or message is loaded:

- **Bot token → `GET /users/@me/settings`** → 401, bots have no user settings
- **Bearer token without `guilds` scope → `GET /users/@me/guilds`** → 403, insufficient scope
- **Bearer token without `bot` scope → `POST /applications/:appId/bot`** → 403, wrong scope category
- **Unverified user → `POST /guilds`** → 403, must verify email before creating guilds
- **Suspended user → `PATCH /users/@me`** → 403, only safety-hub and appeals reachable
- **Disabled user → anything other than `/auth/reactivate`** → 403, account in reactivation flow
- **Unauthenticated request → any route under `/users` or `/guilds`** → 401, layer 1 reject

### Middleware Naming

Every gate middleware is named `require*` so they read uniformly when stacked on a route. One file per middleware under `@/v1/middleware/`. Middleware is built with `createMiddleware<AppEnv>` from `hono/factory` so downstream handlers see the typed context vars:

| Middleware             | Question it answers                                                  |
| ---------------------- | -------------------------------------------------------------------- |
| `requireAuth`          | Is the `Authorization` header valid and the session active?          |
| `requireTokenType`     | Is the session token one of the listed types?                        |
| `requireActiveAccount` | Is the user's account state `ACTIVE`?                                |
| `requireScopes`        | Does the bearer token carry every listed OAuth scope?                |
| `requirePermission`    | Does the user have permission for this action? (layer 4 — see below) |

```ts
// v1/middleware/require-token-type.middleware.ts
import { createMiddleware } from 'hono/factory';
import { ApiError } from '@/lib/api-error';
import { TokenType } from '@/types/token-type';
import type { AppEnv } from '@/types/app-env';

// Restricts a route to specific token categories. Bot-only, user-only, or
// any combination. Runs before any resource is loaded — purely a property
// of the caller, never of the resource being accessed.
export const requireTokenType = (...types: TokenType[]) =>
    createMiddleware<AppEnv>(async (c, next) => {
        const session = c.get('session');
        if (!types.includes(session.tokenType))
            throw ApiError.unauthorized('token_type_not_permitted');
        await next();
    });
```

```ts
// v1/middleware/require-active-account.middleware.ts
import { createMiddleware } from 'hono/factory';
import { ApiError } from '@/lib/api-error';
import { isUserActive } from '@/repositories/user.repo';
import type { AppEnv } from '@/types/app-env';

// Most routes require a fully active account. Unverified users can hit
// the verification flow; suspended users can hit safety-hub and appeals;
// disabled users can hit reactivation; nobody else gets past this.
// "Active" is derived from the timestamp columns — see user.repo.
export const requireActiveAccount = createMiddleware<AppEnv>(
    async (c, next) => {
        const user = c.get('user');
        if (!isUserActive(user)) throw ApiError.forbidden('account_not_active');
        await next();
    },
);
```

```ts
// v1/middleware/require-scopes.middleware.ts
import { createMiddleware } from 'hono/factory';
import { ApiError } from '@/lib/api-error';
import { OAuthScope } from '@/types/oauth-scope';
import type { AppEnv } from '@/types/app-env';

// For OAuth bearer tokens. Set intersection — the token's scope list
// must contain every scope this route requires. Pure check, no DB hit.
export const requireScopes = (...required: OAuthScope[]) =>
    createMiddleware<AppEnv>(async (c, next) => {
        const granted = c.get('session').scopes ?? [];
        const missing = required.filter((s) => !granted.includes(s));
        if (missing.length > 0) throw ApiError.forbidden('insufficient_scope');
        await next();
    });
```

### Access Presets

The full middleware stack belongs on every route line — that's the "scan one route, know its policy" property. To avoid re-typing the common combinations, define preset tuples and spread them. The route declaration still reads top-to-bottom, the typing just shrinks.

```ts
// v1/middleware/access-presets.ts
import { requireAuth } from '@/v1/middleware/require-auth.middleware';
import { requireTokenType } from '@/v1/middleware/require-token-type.middleware';
import { requireActiveAccount } from '@/v1/middleware/require-active-account.middleware';
import { requireScopes } from '@/v1/middleware/require-scopes.middleware';
import { TokenType } from '@/types/token-type';
import { OAuthScope } from '@/types/oauth-scope';

// Presets are middleware tuples spread into the route definition with
// `...userOnly`. Keep them small and named after the access policy they
// represent — never the route they're used by. Adding a new preset is
// fine; modifying an existing one to "fix" a single route is not.

// Logged-in human, account in good standing. The default for most routes.
export const userOnly = [
    requireAuth,
    requireTokenType(TokenType.USER),
    requireActiveAccount,
] as const;

// Logged-in human, account state not checked. Use for safety-hub /
// reactivation / verification flows where suspended/unverified users
// legitimately need access.
export const userAnyState = [
    requireAuth,
    requireTokenType(TokenType.USER),
] as const;

// Either a user OR a bot. Most guild/channel/message routes — actions
// are authored by humans typing OR bots posting, and both are valid.
export const userOrBot = [
    requireAuth,
    requireTokenType(TokenType.USER, TokenType.BOT),
    requireActiveAccount,
] as const;

// Bearer token + every listed OAuth scope. Variadic because each route
// declares its own scope set.
export const bearerWithScopes = (...scopes: OAuthScope[]) =>
    [
        requireAuth,
        requireTokenType(TokenType.BEARER),
        requireActiveAccount,
        requireScopes(...scopes),
    ] as const;
```

### `@me` vs `:userId`

Self-actions and other-user actions are split into separate routes. `@` is not a valid character in a snowflake, so `/users/@me/...` cannot collide with `/users/:userId/...` — the router matches the literal path first, then falls through to the parameterized one.

This split replaces any "self-bypass" middleware pattern. The benefit is that each route's policy is unambiguous on its own line: `@me` routes are self-only and need only `requireAuth`; `:userId` routes act on someone else and require a permission check.

| Action                 | Route                   | Middleware                                                   |
| ---------------------- | ----------------------- | ------------------------------------------------------------ |
| Read own profile       | `GET /users/@me`        | `...userOnly`                                                |
| Update own profile     | `PATCH /users/@me`      | `...userOnly`                                                |
| Delete own account     | `DELETE /users/@me`     | `...userOnly`                                                |
| Export own data (GDPR) | `GET /users/@me/export` | `...userOnly`                                                |
| Read another user      | `GET /users/:userId`    | `...userOnly` + `requirePermission({ type: 'users.read' })`  |
| Admin-update a user    | `PATCH /users/:userId`  | `...userOnly` + `requirePermission({ type: 'users.write' })` |

`@me` routes are mounted **before** `:userId` routes in the router so Hono matches the literal segment first.

### Mounting on `v1`

```ts
// v1/index.ts
import { Hono } from 'hono';
import { auth } from '@/v1/routes/auth.route';
import { users } from '@/v1/routes/users.route';
import { guilds } from '@/v1/routes/guilds.route';
import { channels } from '@/v1/routes/channels.route';
import { oauth2 } from '@/v1/routes/oauth2.route';
import { applications } from '@/v1/routes/applications.route';
import { safetyHub } from '@/v1/routes/safety-hub.route';
import type { AppEnv } from '@/types/app-env';

export const v1 = new Hono<AppEnv>();
v1.route('/auth', auth);
v1.route('/users', users);
v1.route('/guilds', guilds);
v1.route('/channels', channels);
v1.route('/oauth2', oauth2);
v1.route('/applications', applications);
v1.route('/safety-hub', safetyHub);
```

### Soft Deprecation

When a resource is renamed, dual-mount both paths against the same router for one release so stale clients keep working. Comment with the migration that introduced the rename and the cutover plan.

```ts
// Rename: `gdms` → `group-dms` (DB migration 00187). Both paths point at
// the same router for one release so stale clients keep working; remove
// `/gdms` once frontends cut over.
v1.route('/group-dms', groupDms);
v1.route('/gdms', groupDms);
```

### Status Codes

| Status | When                                                                                          |
| ------ | --------------------------------------------------------------------------------------------- |
| 401    | No token, invalid token, expired token, revoked token, wrong token type for prefix            |
| 403    | Token valid but caller-state or scope blocks the route (suspended, unverified, missing scope) |
| 403    | Token valid, route reachable, but resource-level permission denies (handled at layer 4)       |
| 404    | Resource doesn't exist OR exists but isn't visible to the caller (see "404 vs 403" below)     |

**404 vs 403.** When a user isn't a member of a guild and asks for one of its channels, return **404** — never 403. Returning 403 leaks the existence of the resource. Once the caller has any visibility into the resource (they ARE a member), distinguishing "exists but you can't edit it" with 403 is fine because they can already see the resource.

## Resource Permissions

Layer 4. Every authz decision in the app — "can this actor do this action?" — flows through one function: `can(actorId, action)`. HTTP middleware, WebSocket handlers, service methods, the frontend's UI-gating endpoint — they all call into the same place. There is exactly one function in the codebase that knows the rules.

This is the most important architectural rule in the auth system. If `can()` is wrong, you fix one function. If permission logic is sprinkled across handlers and services, you can never be confident an audit covered every path.

### The `Action` Type

Every permission question is an `Action` — a discriminated union variant where the `type` field names the action and the rest of the fields carry the resource context needed to answer the question. Action variants without a resource id are global flags; variants with resource ids are scoped to that resource.

```ts
// types/action.ts

export type Action =
    // Global flags — no resource context, role-based answer
    | { type: 'users.read' }
    | { type: 'users.write' }

    // User-scoped — operations targeting a specific user
    | { type: 'user.ban'; targetUserId: string }

    // Guild-scoped
    | { type: 'guild.read'; guildId: string }
    | { type: 'guild.update'; guildId: string }
    | { type: 'guild.delete'; guildId: string }
    | { type: 'guild.kick_member'; guildId: string; targetUserId: string }
    | { type: 'guild.ban_member'; guildId: string; targetUserId: string }
    | { type: 'guild.manage_roles'; guildId: string }
    | { type: 'guild.manage_channels'; guildId: string }

    // Channel-scoped — channel.guildId is loaded inside `can()`, the
    // route handler doesn't have to provide it
    | { type: 'channel.read'; channelId: string }
    | { type: 'channel.send_messages'; channelId: string }
    | { type: 'channel.manage_messages'; channelId: string }
    | { type: 'channel.manage'; channelId: string }
    | { type: 'channel.delete'; channelId: string }

    // Message-scoped — author of the message can always delete their own
    | { type: 'message.delete'; channelId: string; messageId: string };
```

The TypeScript exhaustiveness checker is your friend here: when you add a new variant, the `can()` function won't compile until you handle it. New permissions can never be silently forgotten.

### The `can()` Function

```ts
// services/permissions.service.ts
import { Action } from '@/types/action';
import { hasGlobalFlag } from '@/services/permissions/flags';
import { hasGuildPermission, canSeeGuild } from '@/services/permissions/guild';
import { hasChannelPermission } from '@/services/permissions/channel';
import { canDeleteMessage } from '@/services/permissions/message';

// Single source of truth for "can this actor do this action?" Every
// permission check in the app — middleware, gateway, services, the
// frontend's /me/permissions endpoint — funnels through here. New
// permissions land as new Action variants; the exhaustive switch makes
// the compiler tell you which checks are missing.
export const can = async (
    actorId: string,
    action: Action,
): Promise<boolean> => {
    switch (action.type) {
        case 'users.read':
            return hasGlobalFlag(actorId, 'users.read');
        case 'users.write':
            return hasGlobalFlag(actorId, 'users.write');
        case 'user.ban':
            return hasGlobalFlag(actorId, 'users.ban');

        case 'guild.read':
            return canSeeGuild(actorId, action.guildId);
        case 'guild.update':
        case 'guild.delete':
        case 'guild.manage_roles':
        case 'guild.manage_channels':
            return hasGuildPermission(actorId, action.guildId, 'MANAGE_GUILD');
        case 'guild.kick_member':
            return hasGuildPermission(actorId, action.guildId, 'KICK_MEMBERS');
        case 'guild.ban_member':
            return hasGuildPermission(actorId, action.guildId, 'BAN_MEMBERS');

        case 'channel.read':
            return hasChannelPermission(
                actorId,
                action.channelId,
                'VIEW_CHANNEL',
            );
        case 'channel.send_messages':
            return hasChannelPermission(
                actorId,
                action.channelId,
                'SEND_MESSAGES',
            );
        case 'channel.manage_messages':
            return hasChannelPermission(
                actorId,
                action.channelId,
                'MANAGE_MESSAGES',
            );
        case 'channel.manage':
        case 'channel.delete':
            return hasChannelPermission(
                actorId,
                action.channelId,
                'MANAGE_CHANNELS',
            );

        case 'message.delete':
            return canDeleteMessage(
                actorId,
                action.channelId,
                action.messageId,
            );
    }
};
```

The helper functions (`hasGuildPermission`, `hasChannelPermission`, `canDeleteMessage`) live in `services/permissions/` next to the main service, each in its own file. They handle their corner of the rules — guild-level role bitfields, channel overwrite resolution, message-author bypass for deletes — but they're only called from `can()`. Nothing else in the app calls them directly.

### The `requirePermission` Middleware

The middleware is a thin shim around `can()`. It accepts either a static action (no resource context needed) or a closure that builds one from the context.

```ts
// v1/middleware/require-permission.middleware.ts
import { createMiddleware } from 'hono/factory';
import { can } from '@/services/permissions.service';
import { ApiError } from '@/lib/api-error';
import type { Context } from 'hono';
import type { Action } from '@/types/action';
import type { AppEnv } from '@/types/app-env';

// Either a static action (for global flags) or a function that builds
// the action from the context (for resource-scoped permissions). Both
// forms route through the same `can()` — the middleware only handles
// the request-to-action translation.
type PermissionInput = Action | ((c: Context<AppEnv>) => Action);

export const requirePermission = (input: PermissionInput) =>
    createMiddleware<AppEnv>(async (c, next) => {
        const action = typeof input === 'function' ? input(c) : input;
        const allowed = await can(c.get('user').id, action);
        if (!allowed) throw ApiError.forbidden('insufficient_permissions');
        await next();
    });
```

### Calling `can()` Outside Middleware

The middleware is one of several callers. The gateway, services, and any code that needs an authz answer call `can()` directly. The point of having one function is that _every_ layer asks the same way.

```ts
// gateway/handlers/typing-start.ts
// Gateway handler — there's no Hono context, just a socket and a
// payload. Same authz question, same function call.
export const handleTypingStart = async (
    socket: GatewaySocket,
    payload: TypingStartPayload,
) => {
    const allowed = await can(socket.userId, {
        type: 'channel.send_messages',
        channelId: payload.channel_id,
    });
    if (!allowed) return;
    broadcastTypingStart(payload.channel_id, socket.userId);
};
```

```ts
// services/message.service.ts
// Service-level check — the route layer might allow the operation in
// general, but a sub-step has its own permission requirement. Re-check
// here rather than trust that the middleware covered it.
export const pinMessage = async (
    actorId: string,
    channelId: string,
    messageId: string,
) => {
    const allowed = await can(actorId, {
        type: 'channel.manage_messages',
        channelId,
    });
    if (!allowed) throw ApiError.forbidden('insufficient_permissions');
    await messageRepo.pin(messageId);
};
```

### UI Gating Endpoint

The frontend hides buttons users can't use. To do that, it needs to know what `can()` would return for a list of actions, without actually performing them. Single endpoint, batched answers:

```
POST /v1/permissions/check
Body:    { actions: Action[] }
Returns: { results: boolean[] }
```

The handler is just `Promise.all(actions.map((a) => can(userId, a)))`. The frontend uses this to gate UI. The server STILL re-runs `can()` on every mutation — this endpoint is a hint for the UI, never authoritative.

### Route Examples

```ts
// v1/routes/users.route.ts
import { Hono } from 'hono';
import * as UserController from '@/v1/controllers/user.controller';
import { userOnly } from '@/v1/middleware/access-presets';
import { requirePermission } from '@/v1/middleware/require-permission.middleware';
import type { AppEnv } from '@/types/app-env';

export const users = new Hono<AppEnv>();

// `@me` routes — self-actions only need requireAuth (via userOnly).
// No permission check because acting on yourself is always allowed.
// Avatar upload uses c.req.parseBody() in the controller — Hono parses
// multipart on demand so no upload middleware needs to be wired here.
users.get('/@me', ...userOnly, UserController.getMe);
users.patch('/@me', ...userOnly, UserController.updateMe);
users.delete('/@me', ...userOnly, UserController.deleteMe);
users.get('/@me/export', ...userOnly, UserController.exportMe);
users.get('/@me/sessions', ...userOnly, UserController.listMySessions);

// Other-user routes — require the appropriate permission. These are
// global flags (no resource scope), so the static action form is used.
users.get(
    '/:userId',
    ...userOnly,
    requirePermission({ type: 'users.read' }),
    UserController.getUserById,
);
users.patch(
    '/:userId',
    ...userOnly,
    requirePermission({ type: 'users.write' }),
    UserController.updateUser,
);

users.get(
    '/',
    ...userOnly,
    requirePermission({ type: 'users.read' }),
    UserController.searchUsers,
);
```

```ts
// v1/routes/guilds.route.ts
import { Hono } from 'hono';
import * as GuildController from '@/v1/controllers/guild.controller';
import { userOnly, userOrBot } from '@/v1/middleware/access-presets';
import { requirePermission } from '@/v1/middleware/require-permission.middleware';
import type { AppEnv } from '@/types/app-env';

export const guilds = new Hono<AppEnv>();

// Guild creation has no resource yet, just a flag. Guild reads/writes
// use the resource-scoped form, pulling the guildId from the path.
guilds.post('/', ...userOnly, GuildController.createGuild);

guilds.get(
    '/:guildId',
    ...userOrBot,
    requirePermission((c) => ({
        type: 'guild.read',
        guildId: c.req.param('guildId'),
    })),
    GuildController.getGuild,
);
guilds.patch(
    '/:guildId',
    ...userOrBot,
    requirePermission((c) => ({
        type: 'guild.update',
        guildId: c.req.param('guildId'),
    })),
    GuildController.updateGuild,
);
guilds.delete(
    '/:guildId',
    ...userOrBot,
    requirePermission((c) => ({
        type: 'guild.delete',
        guildId: c.req.param('guildId'),
    })),
    GuildController.deleteGuild,
);

guilds.delete(
    '/:guildId/members/:userId',
    ...userOrBot,
    requirePermission((c) => ({
        type: 'guild.kick_member',
        guildId: c.req.param('guildId'),
        targetUserId: c.req.param('userId'),
    })),
    GuildController.kickMember,
);
```

```ts
// v1/routes/channels.route.ts
import { Hono } from 'hono';
import * as ChannelController from '@/v1/controllers/channel.controller';
import { userOrBot } from '@/v1/middleware/access-presets';
import { requirePermission } from '@/v1/middleware/require-permission.middleware';
import type { AppEnv } from '@/types/app-env';

export const channels = new Hono<AppEnv>();

// Note: channel-scoped actions only need the channelId; can() loads the
// channel and walks up to its guild to compute permissions. The route
// handler doesn't have to know the guild hierarchy.
channels.get(
    '/:channelId',
    ...userOrBot,
    requirePermission((c) => ({
        type: 'channel.read',
        channelId: c.req.param('channelId'),
    })),
    ChannelController.getChannel,
);
channels.patch(
    '/:channelId',
    ...userOrBot,
    requirePermission((c) => ({
        type: 'channel.manage',
        channelId: c.req.param('channelId'),
    })),
    ChannelController.updateChannel,
);
channels.delete(
    '/:channelId',
    ...userOrBot,
    requirePermission((c) => ({
        type: 'channel.delete',
        channelId: c.req.param('channelId'),
    })),
    ChannelController.deleteChannel,
);

channels.post(
    '/:channelId/messages',
    ...userOrBot,
    requirePermission((c) => ({
        type: 'channel.send_messages',
        channelId: c.req.param('channelId'),
    })),
    ChannelController.createMessage,
);

channels.delete(
    '/:channelId/messages/:messageId',
    ...userOrBot,
    requirePermission((c) => ({
        type: 'message.delete',
        channelId: c.req.param('channelId'),
        messageId: c.req.param('messageId'),
    })),
    ChannelController.deleteMessage,
);
```

### Resource Loading

`can()` loads whatever resource it needs to compute the answer — the channel's guild, the guild's owner, the user's role, the channel's overwrites. The controller, when it runs, will load the same resource again to perform the operation. Two queries against the same row in one request.

This is intentional. Postgres caches rows in shared buffers within a connection, so the second fetch is essentially free. The simpler design — `can()` returns boolean, controllers do their own loading — beats the alternative (middleware stashes the resource on the context for controllers to pick up) because it keeps `can()`'s API surface minimal and avoids coupling controller logic to "did the middleware happen to load this?"

If profiling later shows the double-fetch matters for a hot path, optimize that one path. Don't pre-emptively complicate the architecture.

## Rules

- Tokens are bearer credentials — treat them like passwords. Never log, never include in audit `meta`, never put in URLs (referer headers leak), never serialize in error responses.
- All session SQL goes through `auth.repo.ts`. Handlers and services never write SQL directly.
- Session creation always wraps revocation + insertion in `DbManager.runInTransaction`.
- Password change, email change, and "log out everywhere" all call `authRepo.revokeAllUserSessionsFor` inside the same transaction as the state change.
- Single-device policy applies to user sessions only. Bot tokens and bearer tokens are not subject to it — bots run on servers and bearer tokens are issued per-OAuth-app.
- Server-derived device fields (UA, IP, country, parsed browser/OS) are the source of truth for security signals. Client-supplied fields (`X-Client-*`, `X-Device-Name`) are display-only and must never gate authorization.
- The raw `user_agent` is always stored alongside parsed fields — if the parser misclassifies something or a new browser ships, the raw string lets us re-parse historical data.
- New auth methods (passkey, magic link, OAuth provider) get a new `AuthMethod` enum integer. Same for new device types and new token types.
- Token format (segment count, encoding, HMAC algorithm) is versioned by deployment. Changing it invalidates every live session, which is fine — users re-login. Do it during a maintenance window, not silently.
- **Middleware stacks live on every route, not on the router.** Use access presets to keep the typing manageable, but never `app.use('*', requireAuth)` at the top of a router file — every route declaration must show its full access policy on its own line.
- **Layer-2 checks live in middleware — never inside controllers.** A controller that asks "is this a bot token?" is a controller that will eventually be copy-pasted without that check.
- **Layer-2 rejection happens before resource loading.** No DB query for a guild/channel/message until the caller has cleared token-type, account-state, and scope gates.
- **404 leaks nothing; 403 leaks existence.** Use 404 for resources the caller can't see at all; reserve 403 for resources they can see but can't act on.
- **`@me` vs `:userId` are separate routes.** Self-actions don't need permission checks; other-user actions always do. Mount `@me` routes before parameterized ones so Hono matches the literal first.
- New OAuth scopes get a new `OAuthScope` constant and `requireScopes(...)` on every route they unlock — never check scopes inline in controllers.
- New access presets are fine; modifying an existing preset to fit a single special case is not. Add a new named preset instead.
- **Every authz decision goes through `can()`.** Middleware, gateway, services, frontend gating endpoint — same function. New permissions land as new `Action` variants and the exhaustive switch in `can()` flags any case that's not handled.
- **Never check permissions inline.** No `if (user.role === 'admin')` in a controller, no role check in a service method that bypasses `can()`. The action object IS the API; if a check needs to happen, it gets a name as an Action variant.
- **`can()` is async and may load resources.** Treat it as a DB call when reasoning about request latency. The double-fetch with controllers is acceptable because Postgres caches rows within a connection.
- **The frontend gating endpoint is a hint, not an authority.** Server still re-runs `can()` on every mutation. The endpoint exists so the UI doesn't show buttons that 403; that's its only job.

---

# Observability

## Sentry

DSN-gated. If `SENTRY_DSN` (server) or `GLOBAL_ENV.SENTRY_DSN` (frontend) is unset, Sentry init is a complete no-op. Local dev stays quiet, self-hosters don't need an account, and CI runs don't pollute the prod project. Treat the DSN as observability config only — never branch app behavior on whether Sentry is enabled.

### Frontend Init

Single entry point in `services/sentry.ts`, called once from `main.tsx` before render.

```ts
// services/sentry.ts
import * as Sentry from '@sentry/react';
import { env } from '@/lib/env';

// No-op when DSN is missing. Local dev and self-hosted deploys ship the
// same bundle as prod — the only thing that changes is the GLOBAL_ENV
// block in the shell.
export const initSentry = (): void => {
    if (!env.SENTRY_DSN) {
        if (env.NODE_ENV === 'development') {
            console.warn('[sentry] DSN not set, init skipped');
        }
        return;
    }
    Sentry.init({
        dsn: env.SENTRY_DSN,
        release: env.SENTRY_RELEASE,
        environment: env.NODE_ENV,
        initialScope: { tags: env.SENTRY_TAGS },
        tracesSampleRate: env.NODE_ENV === 'production' ? 0.1 : 0,
        replaysSessionSampleRate: 0, // no background replays
        replaysOnErrorSampleRate: 1.0, // full replay when an error fires
        integrations: [
            Sentry.browserTracingIntegration(),
            Sentry.replayIntegration(),
        ],
        beforeSend: dropNoise,
    });
    if (env.NODE_ENV === 'development') {
        // Dev affordance only — Vite tree-shakes this branch out of prod.
        (window as unknown as { Sentry: typeof Sentry }).Sentry = Sentry;
    }
};

// ResizeObserver loop warnings get surfaced as errors by Chrome but are
// harmless in practice. Drop them so the dashboard stays signal-heavy.
const dropNoise = (event: Sentry.ErrorEvent): Sentry.ErrorEvent | null => {
    const message = event.exception?.values?.[0]?.value ?? '';
    if (message.includes('ResizeObserver loop')) return null;
    return event;
};
```

### Backend Init

Workers don't have a long-lived process, so there's no `instrument.ts` side-effect import to "run first." Instead, `@sentry/cloudflare` wraps the entire fetch handler at the entrypoint — the wrapper installs Sentry into each isolate the first time it handles a request, and unhandled exceptions during `fetch` are captured automatically.

```ts
// index.ts (the only entrypoint)
import * as Sentry from '@sentry/cloudflare';
import { app } from './app';
import type { AppEnv } from '@/types/app-env';

const handler = {
    fetch: app.fetch,
} satisfies ExportedHandler<AppEnv['Bindings']>;

// withSentry takes a config-builder (so DSN/release can come from
// per-isolate bindings, not module scope) and the handler to wrap.
// When SENTRY_DSN is null, we return the unwrapped handler so local
// dev and self-hosted deploys don't pull Sentry into the request path.
export default {
    fetch: (req: Request, env: AppEnv['Bindings'], ctx: ExecutionContext) => {
        if (!env.SENTRY_DSN) return handler.fetch(req, env, ctx);
        return Sentry.withSentry(
            () => ({
                dsn: env.SENTRY_DSN!,
                release: env.SENTRY_RELEASE,
                environment: 'production',
                tracesSampleRate: 0.1,
                sendDefaultPii: false,
            }),
            handler,
        ).fetch(req, env, ctx);
    },
};
```

### Three Capture Pathways

Sentry capture is wired in exactly three places. Adding a fourth is a code-review red flag.

| Where                                               | Catches                                                         | Mechanism                                                     |
| --------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------- |
| `<ErrorBoundary>.componentDidCatch`                 | Render-tree errors in the React subtree                         | `Sentry.captureException(err, { extra: { componentStack } })` |
| `Sentry.withSentry(...)` wrapper around `app.fetch` | Anything that throws out of the fetch handler                   | Installed at the entrypoint — no app code involved            |
| `reportToSentry()` called from Hono's `app.onError` | Backend errors funneled through `app.onError` (non-operational) | Single helper, called once from `app.onError`                 |

The architectural rule: **never sprinkle `Sentry.captureException` calls in app code.** If a new capture point seems necessary, it's almost always a sign that one of the three pathways above is mis-configured — or that the error should be allowed to bubble up rather than swallowed at a custom site.

### Operational vs. Non-Operational

Backend errors split into two categories, only one of which goes to Sentry:

- **Operational** — expected failures the app handles cleanly: 4xx validation errors, auth failures, CORS rejections, rate limits, "user not found." `ApiError.badRequest()`, `ApiError.notFound()`, etc. set `isOperational: true`. **Logged, not sent to Sentry.**
- **Non-operational** — unexpected failures: unhandled exceptions, `ApiError.internal()`, anything that escaped a `try/catch`. **Reported to Sentry as alerts.**

```ts
// lib/report-to-sentry.ts
import * as Sentry from '@sentry/cloudflare';
import { ApiError } from '@/lib/api-error';
import type { Context } from 'hono';
import type { AppEnv } from '@/types/app-env';

// The single Sentry capture point for the backend. Operational errors
// (4xx-style ApiErrors, CORS, expected validation failures) are logged
// but NOT reported — they're noise on the dashboard. Only unexpected
// errors and ApiError.internal() get paged. The withSentry wrapper at
// the entrypoint takes care of init, so this function only ever
// captures — it never branches on whether Sentry is "set up."
export const reportToSentry = (err: unknown, c: Context<AppEnv>): void => {
    if (!c.env.SENTRY_DSN) return;
    if (err instanceof ApiError && err.isOperational) return;

    Sentry.withScope((scope) => {
        scope.setTag('method', c.req.method);
        scope.setTag('path', c.req.routePath ?? c.req.path);
        const user = c.get('user');
        if (user?.id) scope.setUser({ id: user.id });
        Sentry.captureException(err);
    });
};
```

The dashboard staying signal-heavy is the whole point. If a 4xx is genuinely worth alerting on (sustained spike of 401s, etc.), that's a metrics-and-thresholds question, not a per-error capture question.

### Tags & Release

Both come from the shell on the frontend, from env vars on the backend. App code never sets them manually:

- **Release** — `GLOBAL_ENV.SENTRY_RELEASE` (frontend), `env.SENTRY_RELEASE` (backend). Set by CI per-deploy. Sentry uses this to group events by deploy and to surface "this error first appeared in release X" data.
- **Tags** — `GLOBAL_ENV.SENTRY_TAGS` is auto-applied at init. New auto-tags get added to the shell, not as `Sentry.setTag(...)` calls in app code.
- **Per-event tags** are fine when context genuinely varies per capture (e.g. `reportToSentry` tagging `method` and `path`). Per-event ≠ global.

### PII

`sendDefaultPii: false` on the backend. The Sentry SDK has a default that attaches IP and user-agent to every event; we explicitly disable it. PII attaches only when we choose to — `scope.setUser({ id })` in `reportToSentry` attaches user ID for authenticated requests, nothing else.

If a new field genuinely needs to be on Sentry events for debugging, add it to `setUser` explicitly and document why. Never `sendDefaultPii: true` to "see what's there" — once it's on, removing it doesn't retroactively scrub past events.

### Rules

- DSN-gated everywhere. Init is a no-op when the DSN is unset, and the unwrapped code path stays valid. Never branch app behavior on `SENTRY_DSN` for anything other than enabling Sentry.
- Sentry init runs once per isolate, lazily. Frontend: `initSentry()` from `main.tsx` before render. Backend: `Sentry.withSentry(...)` wraps the default fetch export at `index.ts`. There is no separate `instrument.ts` — Workers don't have a module-load-order story to manage.
- New entrypoints (e.g. a queue consumer, a scheduled Worker) get the same `withSentry(...)` wrapper around their handler — no separate init file.
- Capture happens in exactly three places: the React `<ErrorBoundary>`, Sentry's auto-installed handler hooks (which `withSentry` registers per isolate), and `reportToSentry()` called from `app.onError`. Don't add a fourth.
- Operational `ApiError`s (4xx) are logged, not captured. Only non-operational errors and unhandled exceptions go to Sentry.
- Release and tags come from the shell / bindings at init time. App code never calls `Sentry.setTag` for values that should apply globally — those belong in `GLOBAL_ENV.SENTRY_TAGS` (frontend) or the `withSentry` config (backend).
- `sendDefaultPii: false` on the backend. Attach user ID explicitly in `reportToSentry`; never enable default PII.
- Frontend: `window.Sentry` is exposed only in dev for DevTools probing. Vite dead-code-eliminates the assignment in prod builds.

---

# Feature Flags

A flag is not a boolean — it's a function: `evaluate(key, context) → boolean`. The context is everything known about the caller and the request: the user, their role, the deploy environment, a rollout bucket. The same flag, same key, different context → potentially different answer. Kill switches, percentage rollouts, and role gating are not separate features — they're different rule types feeding that one function.

Two architectural rules sit above everything else:

- **The server is the single source of truth.** Clients receive a _pre-evaluated_ snapshot (`{ key: boolean }`) and never decide who's in a cohort. You can't trust the client, and the same evaluator has to run for the API, SSR, queue consumers, and webhooks. The frontend snapshot is a UX hint; anything sensitive is re-checked on the backend with the same evaluator (mirrors the `can()` gating-endpoint rule under Resource Permissions).
- **Flags are temporal — they exist to be removed.** That's what separates a flag from config. The test: _does this have an end state where one branch wins and the other gets deleted?_ If yes, it's a flag, and it gets a kill date. If no — "which payment processor", "the plan's seat limit" — it's config or a plan entitlement and lives elsewhere, never the flags table.

The whole subsystem is one migration, one pure evaluator, one service, one bootstrap endpoint, a small admin CRUD surface, and a frontend store. Reference implementation: `packages/db/migrations/00002-feature-flags.js`, `apps/api/src/lib/flag-evaluator.ts`, `apps/api/src/repositories/feature-flag.repo.ts`, and the `FlagRuleType` / `FeatureFlag*` types in `@tin0d0/common`.

## Data Model

Three tables. `feature_flags.enabled` is the global kill switch — off returns `default_value` for everyone, bypassing every rule. `feature_flag_rules` is **ordered, first-match-wins** — real targeting is "internal users always, then 10% of pro tier, then off", which is three ordered rules, not AND/OR composition inside one row. `feature_flag_audit` is append-only and written inside the same transaction as every change.

```sql
CREATE TABLE feature_flags (
    key            TEXT        PRIMARY KEY,        -- natural key; IS the identity, no surrogate PK
    description    TEXT        NOT NULL DEFAULT '',
    enabled        BOOLEAN     NOT NULL DEFAULT FALSE,  -- global kill switch
    default_value  BOOLEAN     NOT NULL DEFAULT FALSE,
    kill_date      TIMESTAMPTZ,                    -- intended removal date (flag-debt tracking)
    archived_at    TIMESTAMPTZ,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE feature_flag_rules (
    id          BIGINT      PRIMARY KEY,           -- snowflake
    flag_key    TEXT        NOT NULL REFERENCES feature_flags(key) ON DELETE CASCADE,
    priority    INTEGER     NOT NULL,              -- ascending; first match wins
    rule_type   INTEGER     NOT NULL,              -- FlagRuleType enum
    conditions  JSONB       NOT NULL DEFAULT '{}'::jsonb,
    value       BOOLEAN     NOT NULL,              -- what the flag resolves to on match
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (flag_key, priority)
);

CREATE TABLE feature_flag_audit (
    id         BIGINT      PRIMARY KEY,            -- snowflake; no FK so the trail outlives a deleted flag
    flag_key   TEXT        NOT NULL,
    actor_id   BIGINT      NOT NULL,
    action     TEXT        NOT NULL,
    before     JSONB,
    after      JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

Why ordered rules instead of "match all": ordered first-match-wins is trivial to reason about and to render in an admin UI; AND/OR inside a single rule gets messy fast. `rule_type` is an **integer enum** (`as const`, never TEXT — same as every other enum here). `conditions` is rule-shaped JSONB whose shape is fixed by the `rule_type`:

```ts
// @tin0d0/common — single source of truth, shared by the evaluator and the admin editor.
export const FlagRuleType = {
    USER: 0, // conditions.user_ids — exact user match
    ROLE: 1, // conditions.roles — caller's role
    PERCENTAGE: 2, // conditions.percentage — deterministic 0-99 rollout bucket
    ENVIRONMENT: 3, // conditions.environments — deploy environment name
} as const;
export type FlagRuleType = (typeof FlagRuleType)[keyof typeof FlagRuleType];

export type FlagConditions =
    | { user_ids: string[] }
    | { roles: UserRole[] }
    | { percentage: number }
    | { environments: string[] };
```

Adding a rule type (a tenant/workspace id, a country, a custom claim) is one new enum value + one handler line in the evaluator — nothing else changes. IDs follow the usual rules: rule and audit PKs are snowflake `BIGINT`; the flag's `key` is its own natural identity (it's the token product code reads), so no surrogate PK.

## The Evaluator

One **pure** function, used identically by the snapshot endpoint and backend route gating. No I/O, no caching, no side effects — the caller loads the flag + rules and supplies the context. Every rule type is a one-liner in a handler table; never-nest, every branch is a guard.

```ts
// apps/api/src/lib/flag-evaluator.ts
const RULE_HANDLERS: Record<FlagRuleType, Handler> = {
    [FlagRuleType.USER]: (ctx, cond) =>
        'user_ids' in cond && cond.user_ids.includes(ctx.userId),
    [FlagRuleType.ROLE]: (ctx, cond) =>
        'roles' in cond && ctx.roles.some((r) => cond.roles.includes(r)),
    [FlagRuleType.PERCENTAGE]: (ctx, cond) =>
        'percentage' in cond && ctx.bucket < cond.percentage,
    [FlagRuleType.ENVIRONMENT]: (ctx, cond) =>
        'environments' in cond && cond.environments.includes(ctx.environment),
};

// `enabled === false` is the kill switch: default_value for everyone, rules skipped.
// Otherwise first matching rule wins; no match → default_value. matchedRuleId feeds
// the eval log (null when the kill switch or default answered).
export const evaluate = (flag, rules, ctx): FlagEvalResult => {
    if (!flag.enabled)
        return { value: flag.default_value, matchedRuleId: null };
    const matched = rules.find((r) => ruleMatches(r, ctx));
    if (matched) return { value: matched.value, matchedRuleId: matched.id };
    return { value: flag.default_value, matchedRuleId: null };
};
```

The percentage bucket is **deterministic** — `sha256("${flagKey}:${userId}") % 100` — so a user stays in the same bucket as a rollout ramps from 1% to 100%, instead of flickering in and out. It's hashed with **Web Crypto** (`crypto.subtle.digest`, never `node:crypto`), which is async — so the service computes it and passes it in as `ctx.bucket`, keeping `evaluate` pure and synchronous (and trivial to unit-test with a hardcoded bucket).

## The Service

Owns the I/O the evaluator doesn't: loading flags (cached per isolate), hashing the bucket, building context, and the audited admin mutations.

```ts
// apps/api/src/services/feature-flag.service.ts

// Deterministic rollout bucket. Web Crypto, never node:crypto → runs on Workers.
const bucketFor = async (userId: string, flagKey: string): Promise<number> => {
    const digest = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(`${flagKey}:${userId}`),
    );
    return new DataView(digest).getUint32(0) % 100;
};

// Per-isolate cache of the active flag set — same lifetime story as validateEnv
// and the HMAC key cache. A short TTL bounds cross-isolate staleness; writes in
// this isolate bust it immediately.
let cache: { at: number; flags: FeatureFlagWithRules[] } | null = null;
const CACHE_TTL_MS = 5_000;
const loadActive = async (sql) => {
    if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.flags;
    cache = { at: Date.now(), flags: await featureFlagRepo.listActive(sql) };
    return cache.flags;
};

// Everything the rules target except the per-flag bucket, hashed in just before
// evaluation. Source `roles` from your role model (the user's global role,
// their membership roles in the active resource, etc). ENVIRONMENT is a binding
// (add it to the env schema + Bindings per Environment Variables).
const buildContext = async (c) => {
    const user = c.get('user');
    return {
        userId: user?.id ?? '',
        roles: user ? [user.role] : [],
        environment: validateEnv(c.env).ENVIRONMENT,
    };
};

// GET /flags/snapshot returns this. snapshotFor and isEnabled run the SAME
// evaluator, so the API, SSR, jobs, and webhooks always agree. Unknown/archived
// key → false.
const snapshotFor = async (c): Promise<FlagSnapshot> => {
    const flags = await loadActive(c.get('db'));
    const base = await buildContext(c);
    const snapshot: FlagSnapshot = {};
    for (const flag of flags) {
        const bucket = await bucketFor(base.userId, flag.key);
        const result = evaluate(flag, flag.rules, { ...base, bucket });
        snapshot[flag.key] = result.value;
        logEvaluation(c, base, flag.key, result); // sampled — see Observability
    }
    return snapshot;
};

const isEnabled = async (c, key: string): Promise<boolean> => {
    const flags = await loadActive(c.get('db'));
    const flag = flags.find((f) => f.key === key);
    if (!flag) return false;
    const base = await buildContext(c);
    const result = evaluate(flag, flag.rules, {
        ...base,
        bucket: await bucketFor(base.userId, key),
    });
    logEvaluation(c, base, key, result);
    return result.value;
};
```

Admin mutations (create / update / delete / replace-rules) each write their `feature_flag_audit` row inside the same `DbManager.runInTransaction` as the change, then bust the isolate cache. Rules are edited as a **whole ordered set** (replace-all in one transaction) rather than per-row, which matches the first-match-wins editor and avoids priority-collision gymnastics.

## Endpoints

Everything lives on a single `/flags` resource — no hyphenated sibling. The product reads its own evaluated map from the `/snapshot` sub-path; the staff CRUD is just the collection itself, so **creating a flag is a `POST /flags`**, not a POST to some `/flag-configs`. Admin routes are gated by the most-privileged preset reserved for internal tooling (`adminOnly`, alongside `userOnly`).

```ts
// Product bootstrap — any active user, their own evaluated snapshot.
// Registered before the parameterized routes so the literal wins the match.
flags.get('/snapshot', ...userOnly, getSnapshot); // GET /flags/snapshot → { key: boolean }

// Staff CRUD over the same collection. No `can()` Action variant needed —
// the staff gate IS the check. Creating a flag is a POST to /flags.
flags.get('/', ...adminOnly, listFlagConfigs);
flags.post('/', ...adminOnly, zValidator('json', CreateFlagSchema), createFlag);
flags.patch(
    '/:key',
    ...adminOnly,
    zValidator('json', UpdateFlagSchema),
    updateFlag,
);
flags.delete('/:key', ...adminOnly, deleteFlag);
flags.put(
    '/:key/rules',
    ...adminOnly,
    zValidator('json', ReplaceRulesSchema),
    replaceRules,
);
flags.get('/:key/audit', ...adminOnly, getAudit);
```

`conditions` is validated with a `z.discriminatedUnion('rule_type', [...])` so a percentage payload carrying `user_ids` is a 400, not silently-dead data. PATCH on the flag is three-state for `archived` / `kill_date` (omit = keep, `null` = clear, value = set) per PATCH Semantics.

## Frontend

Hydrate once on session start, expose a hook, done. Zustand store with the actions-key + granular-selector pattern; the server is the source of truth, this store is a read-through cache.

```ts
// stores/flags.store.ts
export const useFlag = (key: string) =>
    useFlagsStore((s) => s.flags[key] ?? false);
export const useFlagsReady = () => useFlagsStore((s) => s.ready);
export const useFlagsActions = () => useFlagsStore((s) => s.actions);
```

- **Unknown key → `false`.** A missing flag is the safest state: nothing new shows. Don't block render on flags being ready.
- **Hydrate in the authenticated layout** (one fetch of `GET /flags/snapshot` once a session exists), via the data-fetching layer so a focus/route-change refetch propagates a flag flip without a hard reload. Start with refetch-on-focus; reach for polling or SSE only if you actually need sub-minute propagation.
- **Dev-only local overrides** (`?flag.<key>=1`, persisted to localStorage) are gold for testing a branch without touching the DB. Gate the whole block behind `import.meta.env.DEV` so Vite strips it from prod.
- **The snapshot is a UX hint, never authority.** The backend re-runs `isEnabled` on anything that matters.
- Keep flags distinct from **plan entitlements** (config — what a billing tier unlocks). Entitlements gate by what was purchased; flags gate by what's being rolled out. Different lifetimes, different homes.

## Flag Debt

Every flag is a fork in the codebase that's meant to be removed once one branch wins. Left alone, dead flags accumulate — the depressing 200-dead-flags codebase is real.

- `feature_flags.kill_date` is the **intended removal date**, set at (or near) creation. It's a reminder, not a functional gate — a flag past its kill date still evaluates normally until someone deletes it.
- The admin list **surfaces debt**: a live flag past its `kill_date` is _overdue_; a live flag older than ~90 days with no `kill_date` set never declared an end state. Both get a badge and roll up into a "needs attention" count. Archived flags don't count.
- Removing a flag is a real task: delete the rows, delete the branches, delete the snapshot reads. The audit trail preserves the history after the row is gone.

## Observability

Log evaluations so "why is this user seeing this?" is answerable in 30 seconds — but **sampled**, not every call. A session bootstrap evaluates every flag and `isEnabled` runs on hot paths, so logging all of them would swamp the event stream.

```ts
const EVAL_LOG_SAMPLE_RATE = 0.01; // 1% — enough to answer questions and spot a misbehaving rollout

const logEvaluation = (c, base, flagKey, result) => {
    if (!base.userId) return;
    if (Math.random() >= EVAL_LOG_SAMPLE_RATE) return;
    // Through the outbox (see Event Publishing) — fire-and-forget via waitUntil,
    // never blocks or breaks the request.
    c.executionCtx.waitUntil(
        outboxRepo.publish(c.get('db'), {
            kind: 'flag.evaluated',
            data: {
                flag_key: flagKey,
                user_id: base.userId,
                result: result.value,
                matched_rule_id: result.matchedRuleId,
            },
        }),
    );
};
```

The four fields — `flag_key`, `user_id`, `result`, `matched_rule_id` — are exactly what you need to explain a single user's experience: which flag, what answer, and which rule produced it (null = kill switch or default). Tune the sample rate up transiently when debugging a specific rollout.

## Rules

- A flag is `evaluate(key, context) → boolean`. Every targeting capability is a rule type feeding the one evaluator — never a bespoke code path.
- The evaluator is **pure and synchronous**: no I/O, no caching, no `crypto.subtle` inside it. The service loads data, hashes the bucket, and passes a complete context in. This keeps it unit-testable with a literal context.
- All flag SQL lives in `feature-flag.repo.ts`; the service orchestrates and owns the cache + audit. Same repo/service split as everything else.
- **Server evaluates; clients consume a snapshot.** Never ship rule data or cohort logic to the client. Re-check sensitive flags on the backend with `isEnabled` — the snapshot is a UX hint.
- `enabled = false` is the global kill switch and short-circuits all rules. Rules are ordered, first-match-wins; `value` lets a rule force a flag _off_ as well as on.
- `rule_type` is an integer enum; `conditions` shape is fixed per type and validated with a discriminated union. Adding a rule type is a new enum value + one handler line + one validator branch.
- Percentage rollouts hash `(flagKey, userId)` with Web Crypto for a **stable** bucket — a user never flickers as the percentage ramps. Never `Math.random()` for cohort assignment.
- Every admin mutation writes an audit row in the **same transaction** and busts the per-isolate cache. Rules are replaced as a whole ordered set, not edited per-row.
- Every flag gets a `kill_date`. Flags are temporal — if it has no end state, it's config or an entitlement, not a flag. Surface overdue / undated flags in the admin UI so debt stays visible.
- Eval logging is **sampled** and fire-and-forget through the outbox — it must never slow or break a request. `{ flag_key, user_id, result, matched_rule_id }` is the minimum that makes "why am I seeing this?" answerable.
- Local dev overrides (`?flag.x=1` / localStorage) are gated behind `import.meta.env.DEV` and stripped from prod builds.
