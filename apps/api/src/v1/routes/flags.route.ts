import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import {
    CreateFlagSchema,
    ReplaceRulesSchema,
    UpdateFlagSchema,
    createFlag,
    deleteFlag,
    getAudit,
    getSnapshot,
    listFlagConfigs,
    replaceRules,
    updateFlag,
} from '@/v1/controllers/flag.controller';
import { adminOnly, userOnly } from '@/v1/middleware/access-presets';
import type { AppEnv } from '@/types/app-env';

// One resource, /flags. The product reads its own evaluated snapshot from
// the /snapshot sub-path; everything else is the staff CRUD collection —
// `POST /flags` creates, `PATCH /flags/:key` edits, and so on. No separate
// hyphenated resource: creating a flag is just a POST to the collection.
export const flags = new Hono<AppEnv>();

// Product bootstrap — any active user, their own evaluated map. Registered
// before the parameterized routes so the literal `/snapshot` wins the
// match. The snapshot is a UX hint; sensitive flags are re-checked on the
// backend with featureFlagService.isEnabled.
flags.get('/snapshot', ...userOnly, getSnapshot);

// Staff-only administration of the collection. The adminOnly gate is the
// whole check — no per-resource permission Action needed.
flags.get('/', ...adminOnly, listFlagConfigs);
flags.post('/', ...adminOnly, zValidator('json', CreateFlagSchema), createFlag);
flags.patch(
    '/:key',
    ...adminOnly,
    zValidator('json', UpdateFlagSchema),
    updateFlag,
);
flags.delete('/:key', ...adminOnly, deleteFlag);
flags.put(
    '/:key/rules',
    ...adminOnly,
    zValidator('json', ReplaceRulesSchema),
    replaceRules,
);
flags.get('/:key/audit', ...adminOnly, getAudit);
