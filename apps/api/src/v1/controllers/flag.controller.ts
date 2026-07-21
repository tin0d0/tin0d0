import type { Context } from 'hono';
import { z } from 'zod';
import { FlagRuleType, UserRole } from '@tin0d0/common/types';
import { ApiError } from '@/lib/api-error';
import { featureFlagService } from '@/services/feature-flag.service';
import type { AppEnv } from '@/types/app-env';

// Two surfaces share the /flags resource:
//   - getSnapshot (GET /flags/snapshot): the product snapshot
//     (`{ key: boolean }`) any active user fetches once on session start.
//     Server-evaluated, never rule data.
//   - the admin CRUD (GET/POST /flags, PATCH/DELETE /flags/:key, …):
//     staff-only. Rules are written as a whole ordered set (PUT), matching
//     the first-match-wins editor.

export const getSnapshot = async (c: Context<AppEnv>) => {
    return c.json(await featureFlagService.snapshotFor(c));
};

// ── Validation ──────────────────────────────────────────────────────

const KeySchema = z
    .string()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9_]+$/, 'lowercase letters, digits, and underscores only');

export const CreateFlagSchema = z
    .object({
        key: KeySchema,
        description: z.string().max(280).optional(),
        enabled: z.boolean().optional(),
        default_value: z.boolean().optional(),
        kill_date: z.string().datetime().nullish(),
    })
    .strict();

// PATCH semantics: omitted → keep, value → set. `kill_date` and `archived`
// are three-state (null clears) — the repo's CASE handles the distinction.
export const UpdateFlagSchema = z
    .object({
        description: z.string().max(280).optional(),
        enabled: z.boolean().optional(),
        default_value: z.boolean().optional(),
        archived: z.boolean().optional(),
        kill_date: z.string().datetime().nullish(),
    })
    .strict();

// One conditions shape per rule_type. Kept as a discriminated set so a
// percentage payload carrying user_ids is a 400, not silently-dead data.
const ConditionsSchema = z.union([
    z.object({ user_ids: z.array(z.string()) }).strict(),
    z.object({ roles: z.array(z.nativeEnum(UserRole)) }).strict(),
    z.object({ percentage: z.number().int().min(0).max(100) }).strict(),
    z.object({ environments: z.array(z.string()) }).strict(),
]);

const RULE_CONDITION_KEY: Record<FlagRuleType, string> = {
    [FlagRuleType.USER]: 'user_ids',
    [FlagRuleType.ROLE]: 'roles',
    [FlagRuleType.PERCENTAGE]: 'percentage',
    [FlagRuleType.ENVIRONMENT]: 'environments',
};

const RuleSchema = z
    .object({
        rule_type: z.nativeEnum(FlagRuleType),
        conditions: ConditionsSchema,
        value: z.boolean(),
    })
    .strict()
    .superRefine((rule, ctx) => {
        const expected = RULE_CONDITION_KEY[rule.rule_type];
        if (!(expected in rule.conditions)) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: `conditions must contain "${expected}" for this rule_type`,
                path: ['conditions'],
            });
        }
    });

export const ReplaceRulesSchema = z
    .object({ rules: z.array(RuleSchema) })
    .strict();

// ── Admin handlers ──────────────────────────────────────────────────

const actorId = (c: Context<AppEnv>): string => {
    const user = c.get('user');
    if (!user) throw ApiError.unauthorized('missing_user');
    return user.id;
};

export const listFlagConfigs = async (c: Context<AppEnv>) => {
    return c.json(await featureFlagService.listConfigs(c.get('db')));
};

export const createFlag = async (c: Context<AppEnv>) => {
    const body = c.req.valid('json' as never) as z.infer<
        typeof CreateFlagSchema
    >;
    const flag = await featureFlagService.create(c, actorId(c), body);
    return c.json(flag, 201);
};

export const updateFlag = async (c: Context<AppEnv>) => {
    const key = c.req.param('key');
    if (!key) throw ApiError.badRequest('key_required');
    const body = c.req.valid('json' as never) as z.infer<
        typeof UpdateFlagSchema
    >;
    const flag = await featureFlagService.update(c, actorId(c), key, body);
    if (!flag) throw ApiError.notFound('flag_not_found');
    return c.json(flag);
};

export const deleteFlag = async (c: Context<AppEnv>) => {
    const key = c.req.param('key');
    if (!key) throw ApiError.badRequest('key_required');
    await featureFlagService.remove(c, actorId(c), key);
    return c.body(null, 204);
};

export const replaceRules = async (c: Context<AppEnv>) => {
    const key = c.req.param('key');
    if (!key) throw ApiError.badRequest('key_required');
    const body = c.req.valid('json' as never) as z.infer<
        typeof ReplaceRulesSchema
    >;
    const flag = await featureFlagService.replaceRules(
        c,
        actorId(c),
        key,
        body.rules,
    );
    if (!flag) throw ApiError.notFound('flag_not_found');
    return c.json(flag);
};

export const getAudit = async (c: Context<AppEnv>) => {
    const key = c.req.param('key');
    if (!key) throw ApiError.badRequest('key_required');
    return c.json(await featureFlagService.getAudit(c.get('db'), key));
};
