import { createMiddleware } from 'hono/factory';
import type { OAuthScope } from '@tin0d0/common/types';
import { ApiError } from '@/lib/api-error';
import type { AppEnv } from '@/types/app-env';

export const requireScopes = (...required: OAuthScope[]) =>
    createMiddleware<AppEnv>(async (c, next) => {
        const session = c.get('session');
        if (!session) throw ApiError.unauthorized('missing_session');
        const granted = session.scopes ?? [];
        const missing = required.filter((scope) => !granted.includes(scope));
        if (missing.length > 0) throw ApiError.forbidden('insufficient_scope');
        await next();
    });
