import { neon, Pool, type NeonQueryFunction } from '@neondatabase/serverless';
import type { ExecutionContext } from 'hono';

type Sql = NeonQueryFunction<false, false>;

const runInTransaction = async <T>(
    databaseUrl: string,
    ctx: ExecutionContext,
    fn: (tx: Sql) => Promise<T>,
): Promise<T> => {
    const pool = new Pool({ connectionString: databaseUrl });
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const tx = ((strings: TemplateStringsArray, ...values: unknown[]) => {
            const text = strings.reduce(
                (acc, part, i) =>
                    acc + part + (i < values.length ? `$${i + 1}` : ''),
                '',
            );
            return client.query(text, values).then((r) => r.rows);
        }) as unknown as Sql;
        const result = await fn(tx);
        await client.query('COMMIT');
        return result;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
        // Close out-of-band so the response stream isn't held by the
        // websocket teardown.
        ctx.waitUntil(pool.end());
    }
};

export const DbManager = {
    getInstance: (databaseUrl: string): Sql => neon(databaseUrl),
    runInTransaction,
};
