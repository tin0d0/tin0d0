import type { Context } from 'hono';
import type { AppEnv } from '@/types/app-env';

type Check = { name: string; ok: boolean };

const checkDb = async (c: Context<AppEnv>): Promise<Check> => {
    try {
        await c.get('db')`SELECT 1`;
        return { name: 'db', ok: true };
    } catch {
        return { name: 'db', ok: false };
    }
};

export const getHealth = async (c: Context<AppEnv>) => {
    const checks = await Promise.all([checkDb(c)]);
    const ok = checks.every((check) => check.ok);
    return c.json({ status: ok ? 'ok' : 'degraded', checks }, ok ? 200 : 503);
};
