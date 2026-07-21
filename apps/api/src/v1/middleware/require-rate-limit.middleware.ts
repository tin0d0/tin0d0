import { createMiddleware } from 'hono/factory';
import { ApiError } from '@/lib/api-error';
import { extractRequestContext } from '@/lib/request-context';
import type { AppEnv, RateLimitType, RateLimiter } from '@/types/app-env';
import type { Context } from 'hono';

type KeyFn = (c: Context<AppEnv>) => string;

// Default key strategy: prefer the authenticated user id (so a logged-in
// user's quota follows them across IPs), fall back to the connecting IP
// for anonymous routes. Returns 'anon' as a last resort so the limiter
// always has something to bucket on.
const defaultKey: KeyFn = (c) => {
    const user = c.get('user');
    if (user?.id) return `user:${user.id}`;
    const ip = extractRequestContext(c).ipAddress;
    return ip ? `ip:${ip}` : 'anon';
};

export const requireRateLimit = (
    type: RateLimitType,
    options?: { key?: KeyFn },
) =>
    createMiddleware<AppEnv>(async (c, next) => {
        const limiter: RateLimiter | undefined = c.env[type];
        // Bindings are absent under `wrangler dev` without --remote; skip
        // rather than crash so local development isn't blocked.
        if (!limiter) {
            await next();
            return;
        }
        const keyFn = options?.key ?? defaultKey;
        const { success } = await limiter.limit({ key: keyFn(c) });
        if (!success) throw ApiError.tooMany('rate_limited');
        await next();
    });
