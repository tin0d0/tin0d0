# `@tin0d0/db`

Postgres migrations for `@tin0d0`. Uses [ley](https://github.com/lukeed/ley) — a
small, file-based migration runner with no schema introspection. Each
migration is a plain JS file exporting `up` and `down` functions that
receive a tagged-template `db` connected to your Postgres.

## Layout

```
packages/db/
  migrations/
    00000-setup.js     ← trigger function + initial schema
    00001-auth.js      ← sessions table, users.{verified,suspended,disabled,deleted}_at, password_hash
    NNNNN-<name>.js    ← your next migration goes here
  ley.config.js        ← driver config (toggle ssl for hosted Postgres)
  package.json
```

## Environment

`ley` reads `PGHOST` / `PGPORT` / `PGUSER` / `PGPASSWORD` / `PGDATABASE` from
the environment. Use **two `.env` files** at the package root, one per stage:

```
packages/db/.env.development
packages/db/.env.production
```

Both files are git-ignored. Example:

```bash
# packages/db/.env.development
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=postgres
PGDATABASE=repo_dev
```

For Neon (or any cloud Postgres), set `ssl: true` in `ley.config.js` and
point `PGHOST` at the Neon endpoint hostname.

## Running migrations

```bash
# Run all pending migrations against the dev DB
pnpm --filter @tin0d0/db migrate:dev

# Same for prod (use with care)
pnpm --filter @tin0d0/db migrate:prod
```

`ley` is idempotent — already-applied migrations are tracked in a
`migrations` table and skipped on re-run. To roll one back:

```bash
pnpm --filter @tin0d0/db exec ley down
```

That runs the `down` function of the **most recent applied** migration.
There's no "down to a specific version" — drop and re-up if you need to
rebuild.

## Adding a migration

1. Pick the next number and a snake-case name. Convention: 5-digit zero-padded
   prefix, dash, kebab name.

    ```
    packages/db/migrations/00002-projects.js
    ```

2. Export `up` and `down` as ESM named functions. Always make `up`
   idempotent (`IF NOT EXISTS`, `IF EXISTS`) so partial failures can
   be re-run safely. The parameter is named `sql` to match the tagged-
   template convention everywhere else in the codebase.

    ```js
    export async function up(sql) {
        await sql`
            CREATE TABLE IF NOT EXISTS projects (
                id          BIGINT       PRIMARY KEY,
                name        TEXT         NOT NULL,
                created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
                updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
            );
        `;
        await sql`
            CREATE TRIGGER projects_updated_at
            BEFORE UPDATE ON projects
            FOR EACH ROW
            EXECUTE FUNCTION set_updated_at();
        `;
    }

    export async function down(sql) {
        await sql`DROP TABLE IF EXISTS projects CASCADE;`;
    }
    ```

3. Run `pnpm --filter @tin0d0/db migrate:dev` to apply locally.

4. Ship the migration in the same PR as the code that depends on it.

## Conventions

These are enforced by code review, not by tooling — see `CLAUDE.md` for
the full list:

- **`BIGINT` snowflake IDs**, never `SERIAL` / `BIGSERIAL` / `UUID`.
- **`TIMESTAMPTZ`** for every time column, never `TIMESTAMP`.
- Every table has `created_at` (`DEFAULT NOW()`) and `updated_at` paired
  with the `set_updated_at()` trigger from `00000-setup.js`.
- Foreign keys to snowflake IDs are also `BIGINT`.
- Enum-shaped columns are `INTEGER` and map to `as const` objects in
  `@tin0d0/common/types`.

## Production rollouts

There's no automated migration step in the deploy pipeline yet. Run
migrations **before** deploying the API code that depends on them, in a
single command from a dev machine with prod env access:

```bash
pnpm --filter @tin0d0/db migrate:prod
```

When the schema change is non-breaking (additive: new column, new
nullable field, new table), this is fine. For breaking changes —
renames, drops, NOT NULL on a populated column — split into two
deploys:

1. Ship code that tolerates both shapes.
2. Run the migration.
3. Ship code that uses only the new shape.

This is the same expand/contract pattern Postgres-using teams have
relied on for a decade. The migration file should always be runnable
without coordinating with a code deploy.
