import type { Context } from 'hono';
import { z } from 'zod';
import { AuthMethod } from '@tin0d0/common/types';
import { ApiError } from '@/lib/api-error';
import { DbManager } from '@/db/manager';
import { authService } from '@/services/auth.service';
import { passwordService } from '@/services/password.service';
import { userRepo } from '@/repositories/user.repo';
import type { AppEnv } from '@/types/app-env';

export const RegisterSchema = z.object({
    email: z.string().email(),
    display_name: z.string().min(1).max(32),
    password: z.string().min(12).max(256),
});

export const LoginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1).max(256),
});

export type RegisterBody = z.infer<typeof RegisterSchema>;
export type LoginBody = z.infer<typeof LoginSchema>;

export const register = async (c: Context<AppEnv>) => {
    const body = c.req.valid('json' as never) as RegisterBody;

    // Hash before opening the transaction — scrypt is the slow part and
    // there's no need to hold a connection while it runs.
    const passwordHash = await passwordService.hash(body.password);

    const result = await DbManager.runInTransaction(
        c.env.DATABASE_URL,
        c.executionCtx,
        async (tx) => {
            const existing = await userRepo.findByEmail(tx, body.email);
            if (existing) throw ApiError.conflict('email_in_use');
            const user = await userRepo.create(tx, {
                email: body.email,
                display_name: body.display_name,
                password_hash: passwordHash,
            });
            const token = await authService.createUserSession({
                c,
                userId: user.id,
                authMethod: AuthMethod.PASSWORD,
                sql: tx,
            });
            return { user, token };
        },
    );

    return c.json(result, 201);
};

export const login = async (c: Context<AppEnv>) => {
    const body = c.req.valid('json' as never) as LoginBody;

    // Find before verifying — verifyPassword on a missing user would skip
    // the timing-safe check, leaking existence. With a found row we
    // always run scrypt; with no row we still run a dummy verify so the
    // response time is roughly comparable.
    const user = await userRepo.findByEmailWithHash(c.get('db'), body.email);
    if (!user || !user.password_hash) {
        // Burn comparable CPU so timing doesn't leak account existence.
        await passwordService.verify(body.password, DUMMY_HASH);
        throw ApiError.unauthorized('invalid_credentials');
    }

    const result = await passwordService.verify(
        body.password,
        user.password_hash,
    );
    if (!result.ok) throw ApiError.unauthorized('invalid_credentials');

    // Re-hash transparently when the stored params are below the current
    // floor. The user paid the verification cost on this request anyway,
    // so amortizing the second hash into the same login is "free".
    const fresh = result.needsRehash
        ? await passwordService.hash(body.password)
        : null;

    const token = await DbManager.runInTransaction(
        c.env.DATABASE_URL,
        c.executionCtx,
        async (tx) => {
            if (fresh) await userRepo.updatePasswordHash(tx, user.id, fresh);
            return authService.createUserSession({
                c,
                userId: user.id,
                authMethod: AuthMethod.PASSWORD,
                sql: tx,
            });
        },
    );

    const { password_hash: _password_hash, ...publicUser } = user;
    return c.json({ user: publicUser, token });
};

// Used by the gateway over a service binding. Validates the bearer
// token and returns the authenticated user; never reveals why a token
// is invalid (same generic 401 as all auth flows).
export const verify = async (c: Context<AppEnv>) => {
    const header = c.req.header('authorization');
    if (!header) throw ApiError.unauthorized('invalid_token');
    // The gateway forwards the raw token without any prefix-shape,
    // matching how the SPA stores it. requireAuth has its own parser
    // for the public API; this endpoint only accepts USER tokens.
    const token = header.trim().split(/\s+/).pop();
    if (!token) throw ApiError.unauthorized('invalid_token');

    const result = await authService.validateToken(c, token);
    if (!result) throw ApiError.unauthorized('invalid_token');
    return c.json({ user: result.user });
};

// Pre-baked scrypt hash of a junk password — used so the missing-user
// path runs comparable CPU work to the password-mismatch path.
const DUMMY_HASH =
    'scrypt$131072$8$1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
