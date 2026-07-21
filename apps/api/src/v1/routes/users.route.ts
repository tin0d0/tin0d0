import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import {
    UpdateUserSchema,
    getMe,
    getUserById,
    updateMe,
} from '@/v1/controllers/user.controller';
import { userOnly } from '@/v1/middleware/access-presets';
import { requirePermission } from '@/v1/middleware/require-permission.middleware';
import type { AppEnv } from '@/types/app-env';

export const users = new Hono<AppEnv>();

// `@me` routes are mounted before `:userId` so the literal segment wins
// the match. Self-actions don't take a permission check; acting on
// yourself is always allowed.
users.get('/@me', ...userOnly, getMe);
users.patch(
    '/@me',
    ...userOnly,
    zValidator('json', UpdateUserSchema),
    updateMe,
);

// Other-user reads are gated by users.read. Add users.write + a PATCH
// /:userId line here when admin edits become a thing.
users.get(
    '/:userId',
    ...userOnly,
    requirePermission({ type: 'users.read' }),
    getUserById,
);
