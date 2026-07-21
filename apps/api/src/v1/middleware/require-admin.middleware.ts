import { createMiddleware } from 'hono/factory';
import { UserRole } from '@tin0d0/common/types';
import { ApiError } from '@/lib/api-error';
import type { AppEnv } from '@/types/app-env';

// Staff gate for the admin app's surfaces (logs viewer, flag config). The
// admin app is internal tooling, so the gate IS the check — these routes
// don't need a per-resource `can()` Action variant, just "is this caller
// an admin or owner?". Runs after requireAuth has loaded the user.
export const requireAdmin = createMiddleware<AppEnv>(async (c, next) => {
    const user = c.get('user');
    if (!user) throw ApiError.unauthorized('missing_user');
    if (user.role !== UserRole.ADMIN && user.role !== UserRole.OWNER)
        throw ApiError.forbidden('admin_only');
    await next();
});
