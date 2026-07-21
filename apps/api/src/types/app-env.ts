import type { NeonQueryFunction } from '@neondatabase/serverless';
import type { OAuthScope, TokenType, User } from '@tin0d0/common/types';

export type SessionContext = {
    id: string;
    user_id: string;
    token_type: TokenType;
    scopes: OAuthScope[] | null;
};

// Shape of Cloudflare's rate-limit binding — `limit({ key })` returns
// { success } and applies the namespace's simple config from wrangler.toml.
export type RateLimiter = {
    limit: (input: { key: string }) => Promise<{ success: boolean }>;
};

// Same `as const` + extracted-type shape as our DB enums, but string-valued
// because each value has to literally match a binding name in wrangler.toml
// for `c.env[type]` to resolve. New limiters: add a wrangler binding, add
// it to AppEnv['Bindings'] below, add the matching key here.
export const RateLimitType = {
    AUTH_LIMITER: 'AUTH_LIMITER',
    API_LIMITER: 'API_LIMITER',
} as const;
export type RateLimitType = (typeof RateLimitType)[keyof typeof RateLimitType];

// The DO classes live in apps/gateway. Cross-worker DurableObjectNamespace
// generics need DurableObject-branded types, which we'd have to import
// across package boundaries. For boilerplate scope we leave the
// namespace untyped and provide a typed wrapper at the call site
// (services/gateway.service.ts) for compile-time guarantees.

export type AppEnv = {
    Bindings: {
        DATABASE_URL: string;
        CLIENT_URL: string;
        TOKEN_SECRET: string;
        ENVIRONMENT: string;
        SENTRY_DSN: string | null;
        SENTRY_RELEASE: string;
        RESEND_API_KEY: string | null;
        MAIL_FROM: string;
        AUTH_LIMITER: RateLimiter;
        API_LIMITER: RateLimiter;
        CHANNEL_TOPIC: DurableObjectNamespace;
        USER_PRESENCE: DurableObjectNamespace;
        WORKER_ID?: string;
    };
    Variables: {
        db: NeonQueryFunction<false, false>;
        session?: SessionContext;
        user?: User;
    };
};
