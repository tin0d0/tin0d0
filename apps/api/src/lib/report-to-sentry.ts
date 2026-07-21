import * as Sentry from '@sentry/cloudflare';
import type { Context } from 'hono';
import { ApiError } from '@/lib/api-error';
import type { AppEnv } from '@/types/app-env';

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
