import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import {
    LoginSchema,
    RegisterSchema,
    login,
    register,
    verify,
} from '@/v1/controllers/auth.controller';
import { requireRateLimit } from '@/v1/middleware/require-rate-limit.middleware';
import { RateLimitType, type AppEnv } from '@/types/app-env';

export const auth = new Hono<AppEnv>();

// AUTH_LIMITER is the aggressive bucket — burns brute-force budget fast.
// Both endpoints are unauthenticated, so the default key strategy
// (extractRequestContext → IP) does the bucketing.
auth.post(
    '/register',
    requireRateLimit(RateLimitType.AUTH_LIMITER),
    zValidator('json', RegisterSchema),
    register,
);
auth.post(
    '/login',
    requireRateLimit(RateLimitType.AUTH_LIMITER),
    zValidator('json', LoginSchema),
    login,
);

// Service-binding-only — apps/gateway calls this on every WebSocket
// upgrade to validate the user's bearer token. Not rate-limited because
// the gateway is the only caller and it has its own connection-rate
// limits at the WS-handshake layer; if you ever expose this publicly,
// add requireRateLimit(API_LIMITER) here.
auth.post('/verify', verify);
