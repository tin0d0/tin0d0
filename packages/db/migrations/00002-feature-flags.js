export async function up(sql) {
    // The flag itself. `enabled` is the global kill switch — flip it off
    // and the flag returns `default_value` for everyone, bypassing every
    // rule. `key` is a human-readable natural key (e.g. new_checkout_flow)
    // and doubles as the token product code reads, so it IS the identity —
    // no snowflake PK here. `kill_date` is flag-debt tracking (the intended
    // removal date); `archived_at` soft-hides a retired flag from the admin
    // list without dropping its audit history.
    await sql`
        CREATE TABLE IF NOT EXISTS feature_flags (
            key            TEXT        PRIMARY KEY,
            description    TEXT        NOT NULL DEFAULT '',
            enabled        BOOLEAN     NOT NULL DEFAULT FALSE,
            default_value  BOOLEAN     NOT NULL DEFAULT FALSE,
            kill_date      TIMESTAMPTZ,
            archived_at    TIMESTAMPTZ,
            created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
    `;
    await sql`
        CREATE TRIGGER feature_flags_updated_at
        BEFORE UPDATE ON feature_flags
        FOR EACH ROW EXECUTE FUNCTION set_updated_at();
    `;

    // Ordered targeting rules. First match wins, evaluated by ascending
    // `priority`. `rule_type` is the FlagRuleType enum; `conditions` is
    // rule-shaped JSON whose shape is fixed per rule_type (user_ids[],
    // roles[], percentage, environments[]). UNIQUE(flag_key, priority)
    // keeps the order unambiguous; the admin UI rewrites the whole ordered
    // set in one transaction rather than editing rows piecemeal.
    await sql`
        CREATE TABLE IF NOT EXISTS feature_flag_rules (
            id          BIGINT      PRIMARY KEY,
            flag_key    TEXT        NOT NULL REFERENCES feature_flags(key) ON DELETE CASCADE,
            priority    INTEGER     NOT NULL,
            rule_type   INTEGER     NOT NULL,
            conditions  JSONB       NOT NULL DEFAULT '{}'::jsonb,
            value       BOOLEAN     NOT NULL,
            created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            UNIQUE (flag_key, priority)
        );
    `;
    await sql`
        CREATE INDEX IF NOT EXISTS feature_flag_rules_flag_idx
        ON feature_flag_rules (flag_key, priority);
    `;
    await sql`
        CREATE TRIGGER feature_flag_rules_updated_at
        BEFORE UPDATE ON feature_flag_rules
        FOR EACH ROW EXECUTE FUNCTION set_updated_at();
    `;

    // Append-only audit trail. Every create / update / delete / rule
    // change lands one row inside the same transaction as the change, so
    // "why did this flag flip, and who did it?" is one query away. No
    // FK to feature_flags so the trail survives a flag's deletion; no
    // updated_at / trigger — rows are never mutated.
    await sql`
        CREATE TABLE IF NOT EXISTS feature_flag_audit (
            id         BIGINT      PRIMARY KEY,
            flag_key   TEXT        NOT NULL,
            actor_id   BIGINT      NOT NULL,
            action     TEXT        NOT NULL,
            before     JSONB,
            after      JSONB,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
    `;
    await sql`
        CREATE INDEX IF NOT EXISTS feature_flag_audit_flag_idx
        ON feature_flag_audit (flag_key, created_at DESC);
    `;
}

export async function down(sql) {
    await sql`DROP TABLE IF EXISTS feature_flag_audit CASCADE;`;
    await sql`DROP TABLE IF EXISTS feature_flag_rules CASCADE;`;
    await sql`DROP TABLE IF EXISTS feature_flags CASCADE;`;
}
