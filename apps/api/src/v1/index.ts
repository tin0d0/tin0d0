import { Hono } from 'hono';
import { admin } from '@/v1/routes/admin.route';
import { auth } from '@/v1/routes/auth.route';
import { flags } from '@/v1/routes/flags.route';
import { users } from '@/v1/routes/users.route';
import type { AppEnv } from '@/types/app-env';

export const v1 = new Hono<AppEnv>();

v1.route('/auth', auth);
v1.route('/users', users);
v1.route('/flags', flags);
v1.route('/admin', admin);
