export async function up(sql) {
    // Structured log lines from every producer (the api Worker, the
    // gateway, anything that forwards through the apps/logs ingest Worker).
    // The shape mirrors @tin0d0/common/logger's LogLine exactly — the ingest
    // worker's dbWriter does a multi-row INSERT into these eight columns.
    //
    // `id` is a snowflake minted at write time by the producer's logger. It
    // doubles as the cursor: snowflakes are time-ordered, so `id DESC` is
    // newest-first and `id > since_id` is the live-tail delta. No separate
    // created_at — `ts` is the producer's timestamp. Append-only, so no
    // updated_at / set_updated_at trigger.
    //
    // `tag` and `document_id` are pulled out of the JSONB `fields` bag onto
    // their own columns so the admin viewer's common filters hit an index
    // instead of scanning JSON.
    await sql`
        CREATE TABLE IF NOT EXISTS logs (
            id          BIGINT      PRIMARY KEY,
            source      TEXT        NOT NULL,
            level       TEXT        NOT NULL,
            event       TEXT        NOT NULL,
            tag         TEXT,
            fields      JSONB       NOT NULL DEFAULT '{}'::jsonb,
            document_id TEXT,
            ts          TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
    `;

    // Cursor pagination and live-tail both order by id; the per-facet
    // indexes keep "filter by source/level then page" off a full scan.
    await sql`CREATE INDEX IF NOT EXISTS logs_id_desc_idx ON logs (id DESC);`;
    await sql`CREATE INDEX IF NOT EXISTS logs_source_idx ON logs (source, id DESC);`;
    await sql`CREATE INDEX IF NOT EXISTS logs_event_idx ON logs (event, id DESC);`;
    await sql`CREATE INDEX IF NOT EXISTS logs_level_idx ON logs (level, id DESC);`;
    await sql`
        CREATE INDEX IF NOT EXISTS logs_document_idx
        ON logs (document_id) WHERE document_id IS NOT NULL;
    `;
}

export async function down(sql) {
    await sql`DROP TABLE IF EXISTS logs CASCADE;`;
}
