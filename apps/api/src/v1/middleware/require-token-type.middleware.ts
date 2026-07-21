import { createMiddleware } from 'hono/factory';
import type { TokenType } from '@tin0d0/common/types';
import { ApiError } from '@/lib/api-error';
import type { AppEnv } from '@/types/app-env';

export const requireTokenType = (...types: TokenType[]) =>
    createMiddleware<AppEnv>(async (c, next) => {
        const session = c.get('session');
        if (!session) throw ApiError.unauthorized('missing_session');
        if (!types.includes(session.token_type))
            throw ApiError.unauthorized('token_type_not_permitted');
        await next();
    });
