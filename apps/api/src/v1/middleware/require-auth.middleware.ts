import { createMiddleware } from 'hono/factory';
import { TokenType } from '@tin0d0/common/types';
import { ApiError } from '@/lib/api-error';
import { authService } from '@/services/auth.service';
import type { AppEnv } from '@/types/app-env';

const PREFIX_BY_TYPE: Record<string, TokenType> = {
    bot: TokenType.BOT,
    bearer: TokenType.BEARER,
};

// Parses the Authorization header, validates the token, and binds the
// session + user to the request context. Rejects when the header prefix
// (Bot / Bearer / none) doesn't match the session's token_type — we don't
// normalize, we don't accept "the right token with the wrong prefix."
export const requireAuth = createMiddleware<AppEnv>(async (c, next) => {
    const header = c.req.header('authorization');
    if (!header) throw ApiError.unauthorized('missing_authorization');

    const { token, expectedType } = parseAuthHeader(header);
    const result = await authService.validateToken(c, token);
    if (!result) throw ApiError.unauthorized('invalid_token');
    if (result.session.token_type !== expectedType)
        throw ApiError.unauthorized('token_type_mismatch');

    c.set('session', result.session);
    c.set('user', result.user);
    await next();
});

const parseAuthHeader = (
    header: string,
): { token: string; expectedType: TokenType } => {
    const parts = header.trim().split(/\s+/);
    if (parts.length === 1 && parts[0]) {
        return { token: parts[0], expectedType: TokenType.USER };
    }
    if (parts.length === 2 && parts[0] && parts[1]) {
        const expectedType = PREFIX_BY_TYPE[parts[0].toLowerCase()];
        if (expectedType === undefined)
            throw ApiError.unauthorized('invalid_token');
        return { token: parts[1], expectedType };
    }
    throw ApiError.unauthorized('invalid_token');
};
