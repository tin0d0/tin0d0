import type { Context } from 'hono';
import { z } from 'zod';
import { ApiError } from '@/lib/api-error';
import { userService } from '@/services/user.service';
import type { AppEnv } from '@/types/app-env';

export const UpdateUserSchema = z
    .object({
        display_name: z.string().min(1).max(32).optional(),
    })
    .strict();

export type UpdateUserBody = z.infer<typeof UpdateUserSchema>;

export const getMe = async (c: Context<AppEnv>) => {
    return c.json(c.get('user'));
};

export const updateMe = async (c: Context<AppEnv>) => {
    const body = c.req.valid('json' as never) as UpdateUserBody;
    const user = c.get('user');
    if (!user) throw ApiError.unauthorized('missing_user');
    const updated = await userService.update(c.get('db'), user.id, body);
    return c.json(updated);
};

export const getUserById = async (c: Context<AppEnv>) => {
    const id = c.req.param('userId');
    if (!id) throw ApiError.badRequest('user_id_required');
    const user = await userService.getById(c.get('db'), id);
    return c.json(user);
};
