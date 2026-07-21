import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { compress } from 'hono/compress';
import { requestId } from 'hono/request-id';
import { ApiError } from '@/lib/api-error';
import { DbManager } from '@/db/manager';
import { validateEnv } from '@/env';
import { reportToSentry } from '@/lib/report-to-sentry';
import { getHealth } from '@/v1/controllers/health.controller';
import { v1 } from '@/v1';
import type { AppEnv } from '@/types/app-env';

export const app = new Hono<AppEnv>();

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

app.use('*', async (c, next) => {
    validateEnv(c.env);
    c.set('db', DbManager.getInstance(c.env.DATABASE_URL));
    await next();
});

app.get('/health', getHealth);
app.route('/v1', v1);

app.notFound((c) => c.json({ error: { code: 'not_found' } }, 404));

app.onError((err, c) => {
    reportToSentry(err, c);
    if (err instanceof ApiError)
        return c.json({ error: { code: err.code } }, err.status);
    return c.json({ error: { code: 'internal' } }, 500);
});
