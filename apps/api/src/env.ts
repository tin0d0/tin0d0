import { z } from 'zod';
import type { AppEnv } from '@/types/app-env';

const EnvSchema = z.object({
    DATABASE_URL: z.string().url(),
    CLIENT_URL: z.string().url(),
    TOKEN_SECRET: z.string().min(32),
    // Deploy environment name — targeted by the ENVIRONMENT flag rule type
    // and used as the flag evaluation context's `environment`.
    ENVIRONMENT: z.string().default('development'),
    SENTRY_DSN: z
        .union([z.string().url(), z.literal('')])
        .nullish()
        .transform((value) => (value ? value : null)),
    SENTRY_RELEASE: z.string(),
    RESEND_API_KEY: z
        .union([z.string().min(1), z.literal('')])
        .nullish()
        .transform((value) => (value ? value : null)),
    MAIL_FROM: z.string().default('noreply@example.com'),
});

let cached: z.infer<typeof EnvSchema> | null = null;

export const validateEnv = (bindings: AppEnv['Bindings']) => {
    if (cached) return cached;
    cached = EnvSchema.parse(bindings);
    return cached;
};
