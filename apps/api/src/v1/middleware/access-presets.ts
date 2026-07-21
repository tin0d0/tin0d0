import { TokenType } from '@tin0d0/common/types';
import type { OAuthScope } from '@tin0d0/common/types';
import { RateLimitType } from '@/types/app-env';
import { requireActiveAccount } from '@/v1/middleware/require-active-account.middleware';
import { requireAdmin } from '@/v1/middleware/require-admin.middleware';
import { requireAuth } from '@/v1/middleware/require-auth.middleware';
import { requireRateLimit } from '@/v1/middleware/require-rate-limit.middleware';
import { requireScopes } from '@/v1/middleware/require-scopes.middleware';
import { requireTokenType } from '@/v1/middleware/require-token-type.middleware';

// Presets are spread into the route definition with `...userOnly`. Keep
// them named after the access policy they represent — never the route
// they're used by. Adding a new preset is fine; modifying an existing
// one to "fix" a single route is not.
//
// API_LIMITER runs first so brute-force token attacks get blocked by IP
// before requireAuth has a chance to fail. Authenticated traffic still
// counts against the same IP bucket, which is good enough for boilerplate
// abuse defense — swap the key strategy on requireRateLimit when a real
// per-user quota becomes important.

export const userOnly = [
    requireRateLimit(RateLimitType.API_LIMITER),
    requireAuth,
    requireTokenType(TokenType.USER),
    requireActiveAccount,
] as const;

export const userAnyState = [
    requireRateLimit(RateLimitType.API_LIMITER),
    requireAuth,
    requireTokenType(TokenType.USER),
] as const;

// Staff-only — the admin app's logs viewer and flag config. A user token
// in good standing whose role is ADMIN or OWNER. The staff gate is the
// whole check; these routes don't carry a per-resource permission.
export const adminOnly = [
    requireRateLimit(RateLimitType.API_LIMITER),
    requireAuth,
    requireTokenType(TokenType.USER),
    requireActiveAccount,
    requireAdmin,
] as const;

export const userOrBot = [
    requireRateLimit(RateLimitType.API_LIMITER),
    requireAuth,
    requireTokenType(TokenType.USER, TokenType.BOT),
    requireActiveAccount,
] as const;

export const bearerWithScopes = (...scopes: OAuthScope[]) =>
    [
        requireRateLimit(RateLimitType.API_LIMITER),
        requireAuth,
        requireTokenType(TokenType.BEARER),
        requireActiveAccount,
        requireScopes(...scopes),
    ] as const;
