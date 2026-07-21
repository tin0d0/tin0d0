import * as Sentry from '@sentry/cloudflare';
import { app } from './app';
import type { AppEnv } from '@/types/app-env';

// Cast at the boundary: Hono types fetch against the lib.dom Request,
// while @cloudflare/workers-types ships its own Request shape. Both
// describe the same runtime object, so the cast is safe and contained.
const handler = {
    fetch: app.fetch as ExportedHandlerFetchHandler<AppEnv['Bindings']>,
} satisfies ExportedHandler<AppEnv['Bindings']>;

export default {
    fetch: (req, env, ctx) => {
        if (!env.SENTRY_DSN) return handler.fetch(req, env, ctx);
        return Sentry.withSentry(
            () => ({
                dsn: env.SENTRY_DSN!,
                release: env.SENTRY_RELEASE,
                environment: 'production',
                tracesSampleRate: 0.1,
                sendDefaultPii: false,
            }),
            handler,
        ).fetch(req, env, ctx);
    },
} satisfies ExportedHandler<AppEnv['Bindings']>;
