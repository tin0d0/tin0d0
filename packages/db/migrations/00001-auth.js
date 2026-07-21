export async function up(sql) {
    // Account lifecycle expressed as timestamps. Each column is
    // independent; "active" is derived (verified_at IS NOT NULL AND
    // deleted_at IS NULL AND disabled_at IS NULL AND (suspended_until
    // IS NULL OR suspended_until < NOW())). Beats a single state enum
    // because timestamps preserve "when did this happen" for free.
    await sql`
        ALTER TABLE users
        ADD COLUMN IF NOT EXISTS verified_at    TIMESTAMPTZ,
        ADD COLUMN IF NOT EXISTS suspended_until TIMESTAMPTZ,
        ADD COLUMN IF NOT EXISTS disabled_at    TIMESTAMPTZ,
        ADD COLUMN IF NOT EXISTS deleted_at     TIMESTAMPTZ,
        ADD COLUMN IF NOT EXISTS password_hash  TEXT;
    `;

    await sql`
        CREATE TABLE IF NOT EXISTS sessions (
            id              BIGINT       PRIMARY KEY,
            user_id         BIGINT       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            token_hash      TEXT         NOT NULL UNIQUE,
            token_type      INTEGER      NOT NULL,
            auth_method     INTEGER      NOT NULL,
            scopes          TEXT[],

            user_agent      TEXT,
            ip_address      INET,
            country_code    TEXT,
            device_type     INTEGER      NOT NULL,
            browser_name    TEXT,
            browser_version TEXT,
            os_name         TEXT,
            os_version      TEXT,

            client_name     TEXT,
            client_version  TEXT,
            device_name     TEXT,

            expires_at      TIMESTAMPTZ  NOT NULL,
            revoked_at      TIMESTAMPTZ,
            last_seen_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
            created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
            updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
        );
    `;

    await sql`
        CREATE INDEX IF NOT EXISTS sessions_user_id_idx
        ON sessions (user_id) WHERE revoked_at IS NULL;
    `;

    await sql`
        CREATE TRIGGER sessions_updated_at
        BEFORE UPDATE ON sessions
        FOR EACH ROW
        EXECUTE FUNCTION set_updated_at();
    `;
}

export async function down(sql) {
    await sql`DROP TABLE IF EXISTS sessions CASCADE;`;
    await sql`
        ALTER TABLE users
        DROP COLUMN IF EXISTS password_hash,
        DROP COLUMN IF EXISTS deleted_at,
        DROP COLUMN IF EXISTS disabled_at,
        DROP COLUMN IF EXISTS suspended_until,
        DROP COLUMN IF EXISTS verified_at;
    `;
}
