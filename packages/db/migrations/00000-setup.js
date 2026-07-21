export async function up(sql) {
    // Trigger function to auto-update updated_at on row changes
    await sql`
        CREATE OR REPLACE FUNCTION set_updated_at()
        RETURNS TRIGGER AS $$
        BEGIN
            NEW.updated_at = NOW();
            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;
    `;

    await sql`
        CREATE TABLE IF NOT EXISTS users (
            id          BIGINT PRIMARY KEY,
            email       TEXT UNIQUE NOT NULL,
            display_name TEXT NOT NULL,
            role        INTEGER NOT NULL DEFAULT 0,
            created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
    `;

    await sql`
        CREATE TRIGGER users_updated_at
        BEFORE UPDATE ON users
        FOR EACH ROW
        EXECUTE FUNCTION set_updated_at();
    `;

    await sql`CREATE INDEX idx_users_email ON users (email);`;
}

export async function down(sql) {
    await sql`DROP TABLE IF EXISTS users CASCADE;`;
    await sql`DROP FUNCTION IF EXISTS set_updated_at CASCADE;`;
}
