import { createMiddleware } from 'hono/factory';
import { ApiError } from '@/lib/api-error';
import { isUserActive } from '@/repositories/user.repo';
import type { AppEnv } from '@/types/app-env';

export const requireActiveAccount = createMiddleware<AppEnv>(
    async (c, next) => {
        const user = c.get('user');
        if (!user) throw ApiError.unauthorized('missing_user');
        if (!isUserActive(user)) throw ApiError.forbidden('account_not_active');
        await next();
    },
);
