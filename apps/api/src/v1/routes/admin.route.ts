import { Hono } from 'hono';
import {
    listLogs,
    logFacets,
    tailLogs,
} from '@/v1/controllers/logs.controller';
import { adminOnly } from '@/v1/middleware/access-presets';
import type { AppEnv } from '@/types/app-env';

// Staff-only read surfaces for the admin app. Currently the logs viewer;
// other internal read tooling (event stream, etc.) mounts here too.
export const admin = new Hono<AppEnv>();

admin.get('/logs', ...adminOnly, listLogs);
admin.get('/logs/facets', ...adminOnly, logFacets);
admin.get('/logs/since/:sinceId', ...adminOnly, tailLogs);
