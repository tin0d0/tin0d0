import type { Context } from 'hono';
import { UserRole } from '@tin0d0/common/types';
import type { Action } from '@/types/action';
import type { AppEnv } from '@/types/app-env';

// Single source of truth for "can this actor do this action?" Every
// permission check funnels through here — middleware, gateway, services,
// the frontend gating endpoint. New permissions land as new Action
// variants; the exhaustive switch makes the compiler tell you which
// checks are missing.
const can = async (
    c: Context<AppEnv>,
    actorId: string,
    action: Action,
): Promise<boolean> => {
    switch (action.type) {
        case 'users.read':
            return hasAdminRole(c, actorId);
        case 'users.write':
            return hasAdminRole(c, actorId);
    }
};

const hasAdminRole = async (
    c: Context<AppEnv>,
    actorId: string,
): Promise<boolean> => {
    const sql = c.get('db');
    const [row] = await sql`SELECT role FROM users WHERE id = ${actorId}`;
    if (!row) return false;
    const role = (row as { role: UserRole }).role;
    return role === UserRole.ADMIN || role === UserRole.OWNER;
};

export const permissionsService = { can };
