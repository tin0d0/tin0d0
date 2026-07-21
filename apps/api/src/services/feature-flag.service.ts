import type { Context } from 'hono';
import type {
    FeatureFlag,
    FeatureFlagAudit,
    FeatureFlagWithRules,
    FlagConditions,
    FlagRuleType,
    FlagSnapshot,
} from '@tin0d0/common/types';
import { DbManager } from '@/db/manager';
import { validateEnv } from '@/env';
import { evaluate, type FlagEvalContext } from '@/lib/flag-evaluator';
import { featureFlagRepo } from '@/repositories/feature-flag.repo';
import type { AppEnv } from '@/types/app-env';
import type { NeonQueryFunction } from '@neondatabase/serverless';

type Sql = NeonQueryFunction<false, false>;

// Owns the I/O the pure evaluator doesn't: loading flags (cached per
// isolate), hashing the rollout bucket, building the context, and the
// audited admin mutations. The evaluator stays pure and synchronous; this
// is where Web Crypto, the DB, and the cache live.

// Deterministic 0-99 rollout bucket. Web Crypto (never node:crypto) so it
// runs on Workers. Hashing (flagKey, userId) means a user stays in the
// same bucket as a rollout ramps from 1% to 100% — they never flicker.
const bucketFor = async (userId: string, flagKey: string): Promise<number> => {
    const digest = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(`${flagKey}:${userId}`),
    );
    return new DataView(digest).getUint32(0) % 100;
};

// Per-isolate cache of the active flag set — same lifetime story as
// validateEnv and the HMAC key cache. A short TTL bounds cross-isolate
// staleness; a write in this isolate busts it immediately.
let cache: { at: number; flags: FeatureFlagWithRules[] } | null = null;
const CACHE_TTL_MS = 5_000;

const loadActive = async (sql: Sql): Promise<FeatureFlagWithRules[]> => {
    if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.flags;
    const flags = await featureFlagRepo.listActive(sql);
    cache = { at: Date.now(), flags };
    return flags;
};

const bustCache = (): void => {
    cache = null;
};

// Everything the rules target except the per-flag bucket, which is hashed
// in just before evaluation. `roles` is sourced from the user's role; an
// unauthenticated context evaluates as an empty actor (only default_value
// and environment rules can match).
const buildContext = (c: Context<AppEnv>): Omit<FlagEvalContext, 'bucket'> => {
    const user = c.get('user');
    return {
        userId: user?.id ?? '',
        roles: user ? [user.role] : [],
        environment: validateEnv(c.env).ENVIRONMENT,
    };
};

// GET /flags returns this. `snapshotFor` and `isEnabled` run the SAME
// evaluator, so the API, jobs, and webhooks always agree. The bucket is
// hashed per flag so two flags at the same percentage don't move in
// lockstep.
const snapshotFor = async (c: Context<AppEnv>): Promise<FlagSnapshot> => {
    const flags = await loadActive(c.get('db'));
    const base = buildContext(c);
    const snapshot: FlagSnapshot = {};
    for (const flag of flags) {
        const bucket = await bucketFor(base.userId, flag.key);
        snapshot[flag.key] = evaluate(flag, flag.rules, {
            ...base,
            bucket,
        }).value;
    }
    return snapshot;
};

// Backend re-check for anything sensitive — the client snapshot is only a
// UX hint. Unknown / archived key → false (the safest default).
const isEnabled = async (c: Context<AppEnv>, key: string): Promise<boolean> => {
    const flags = await loadActive(c.get('db'));
    const flag = flags.find((f) => f.key === key);
    if (!flag) return false;
    const base = buildContext(c);
    const bucket = await bucketFor(base.userId, key);
    return evaluate(flag, flag.rules, { ...base, bucket }).value;
};

// ── Admin mutations ─────────────────────────────────────────────────
//
// Each writes a feature_flag_audit row inside the same transaction as the
// change, then busts the per-isolate cache. Rules are replaced as a whole
// ordered set, matching the first-match-wins editor.

const listConfigs = (sql: Sql): Promise<FeatureFlagWithRules[]> =>
    featureFlagRepo.listAll(sql);

const getAudit = (sql: Sql, key: string): Promise<FeatureFlagAudit[]> =>
    featureFlagRepo.listAudit(sql, key);

type CreateInput = {
    key: string;
    description?: string;
    enabled?: boolean;
    default_value?: boolean;
    kill_date?: string | null;
};

const create = async (
    c: Context<AppEnv>,
    actorId: string,
    input: CreateInput,
): Promise<FeatureFlag> => {
    const flag = await DbManager.runInTransaction(
        c.env.DATABASE_URL,
        c.executionCtx,
        async (tx) => {
            const created = await featureFlagRepo.createFlag(tx, {
                key: input.key,
                description: input.description ?? '',
                enabled: input.enabled ?? false,
                default_value: input.default_value ?? false,
                kill_date: input.kill_date ?? null,
            });
            await featureFlagRepo.insertAudit(tx, {
                flagKey: input.key,
                actorId,
                action: 'create',
                before: null,
                after: created,
            });
            return created;
        },
    );
    bustCache();
    return flag;
};

type UpdateInput = {
    description?: string;
    enabled?: boolean;
    default_value?: boolean;
    archived?: boolean;
    kill_date?: string | null;
};

const update = async (
    c: Context<AppEnv>,
    actorId: string,
    key: string,
    input: UpdateInput,
): Promise<FeatureFlag | undefined> => {
    const flag = await DbManager.runInTransaction(
        c.env.DATABASE_URL,
        c.executionCtx,
        async (tx) => {
            const before = await featureFlagRepo.findFlag(tx, key);
            if (!before) return undefined;
            const updated = await featureFlagRepo.updateFlag(tx, key, input);
            await featureFlagRepo.insertAudit(tx, {
                flagKey: key,
                actorId,
                action: 'update',
                before,
                after: updated ?? null,
            });
            return updated;
        },
    );
    bustCache();
    return flag;
};

const remove = async (
    c: Context<AppEnv>,
    actorId: string,
    key: string,
): Promise<void> => {
    await DbManager.runInTransaction(
        c.env.DATABASE_URL,
        c.executionCtx,
        async (tx) => {
            const before = await featureFlagRepo.findFlag(tx, key);
            await featureFlagRepo.deleteFlag(tx, key);
            await featureFlagRepo.insertAudit(tx, {
                flagKey: key,
                actorId,
                action: 'delete',
                before: before ?? null,
                after: null,
            });
        },
    );
    bustCache();
};

type RuleInput = {
    rule_type: FlagRuleType;
    conditions: FlagConditions;
    value: boolean;
};

const replaceRules = async (
    c: Context<AppEnv>,
    actorId: string,
    key: string,
    rules: RuleInput[],
): Promise<FeatureFlagWithRules | undefined> => {
    const result = await DbManager.runInTransaction(
        c.env.DATABASE_URL,
        c.executionCtx,
        async (tx) => {
            const before = await featureFlagRepo.findWithRules(tx, key);
            if (!before) return undefined;
            const inserted = await featureFlagRepo.replaceRules(tx, key, rules);
            await featureFlagRepo.insertAudit(tx, {
                flagKey: key,
                actorId,
                action: 'replace_rules',
                before: before.rules,
                after: inserted,
            });
            return { ...before, rules: inserted };
        },
    );
    bustCache();
    return result;
};

export const featureFlagService = {
    snapshotFor,
    isEnabled,
    listConfigs,
    getAudit,
    create,
    update,
    remove,
    replaceRules,
};
