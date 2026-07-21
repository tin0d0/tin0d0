import type { Context } from 'hono';
import { createMiddleware } from 'hono/factory';
import { ApiError } from '@/lib/api-error';
import { permissionsService } from '@/services/permissions.service';
import type { Action } from '@/types/action';
import type { AppEnv } from '@/types/app-env';

type PermissionInput = Action | ((c: Context<AppEnv>) => Action);

export const requirePermission = (input: PermissionInput) =>
    createMiddleware<AppEnv>(async (c, next) => {
        const user = c.get('user');
        if (!user) throw ApiError.unauthorized('missing_user');
        const action = typeof input === 'function' ? input(c) : input;
        const allowed = await permissionsService.can(c, user.id, action);
        if (!allowed) throw ApiError.forbidden('insufficient_permissions');
        await next();
    });
