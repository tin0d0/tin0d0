import { snowflake } from '@tin0d0/common/utils';
import type { NeonQueryFunction } from '@neondatabase/serverless';
import type {
    FeatureFlag,
    FeatureFlagAudit,
    FeatureFlagRule,
    FeatureFlagWithRules,
    FlagConditions,
    FlagRuleType,
} from '@tin0d0/common/types';

type Sql = NeonQueryFunction<false, false>;

type CreateFlagInput = {
    key: string;
    description: string;
    enabled: boolean;
    default_value: boolean;
    kill_date?: string | null;
};

type UpdateFlagInput = {
    description?: string;
    enabled?: boolean;
    default_value?: boolean;
    archived?: boolean;
    // undefined → keep, null → clear, ISO string → set.
    kill_date?: string | null;
};

// One ordered rule as supplied by the admin editor. Priority is assigned
// from array order at write time, so callers never set it themselves.
type RuleInput = {
    rule_type: FlagRuleType;
    conditions: FlagConditions;
    value: boolean;
};

type AuditInput = {
    flagKey: string;
    actorId: string;
    action: string;
    before: unknown | null;
    after: unknown | null;
};

// Groups a flat (flags, rules) pair into FeatureFlagWithRules[]. Rules
// arrive pre-sorted by (flag_key, priority) so per-flag order is correct
// without re-sorting.
const groupRules = (
    flags: FeatureFlag[],
    rules: FeatureFlagRule[],
): FeatureFlagWithRules[] => {
    const byFlag = new Map<string, FeatureFlagRule[]>();
    for (const rule of rules) {
        const list = byFlag.get(rule.flag_key) ?? [];
        list.push(rule);
        byFlag.set(rule.flag_key, list);
    }
    return flags.map((flag) => ({
        ...flag,
        rules: byFlag.get(flag.key) ?? [],
    }));
};

// Active (non-archived) flags + rules — the set the evaluator reads.
const listActive = async (sql: Sql): Promise<FeatureFlagWithRules[]> => {
    const flags = (await sql`
        SELECT key, description, enabled, default_value, kill_date, archived_at, created_at, updated_at
        FROM feature_flags
        WHERE archived_at IS NULL
        ORDER BY key ASC
    `) as unknown as FeatureFlag[];
    const rules = (await sql`
        SELECT id, flag_key, priority, rule_type, conditions, value, created_at, updated_at
        FROM feature_flag_rules
        WHERE flag_key IN (SELECT key FROM feature_flags WHERE archived_at IS NULL)
        ORDER BY flag_key ASC, priority ASC
    `) as unknown as FeatureFlagRule[];
    return groupRules(flags, rules);
};

// Every flag (including archived) + rules — the admin list. Live flags
// sort first, then archived, each block alphabetical.
const listAll = async (sql: Sql): Promise<FeatureFlagWithRules[]> => {
    const flags = (await sql`
        SELECT key, description, enabled, default_value, kill_date, archived_at, created_at, updated_at
        FROM feature_flags
        ORDER BY (archived_at IS NOT NULL), key ASC
    `) as unknown as FeatureFlag[];
    const rules = (await sql`
        SELECT id, flag_key, priority, rule_type, conditions, value, created_at, updated_at
        FROM feature_flag_rules
        ORDER BY flag_key ASC, priority ASC
    `) as unknown as FeatureFlagRule[];
    return groupRules(flags, rules);
};

const findWithRules = async (
    sql: Sql,
    key: string,
): Promise<FeatureFlagWithRules | undefined> => {
    const [flag] = (await sql`
        SELECT key, description, enabled, default_value, kill_date, archived_at, created_at, updated_at
        FROM feature_flags WHERE key = ${key}
    `) as unknown as FeatureFlag[];
    if (!flag) return undefined;
    const rules = (await sql`
        SELECT id, flag_key, priority, rule_type, conditions, value, created_at, updated_at
        FROM feature_flag_rules
        WHERE flag_key = ${key}
        ORDER BY priority ASC
    `) as unknown as FeatureFlagRule[];
    return { ...flag, rules };
};

const findFlag = async (
    sql: Sql,
    key: string,
): Promise<FeatureFlag | undefined> => {
    const [row] = (await sql`
        SELECT key, description, enabled, default_value, kill_date, archived_at, created_at, updated_at
        FROM feature_flags WHERE key = ${key}
    `) as unknown as FeatureFlag[];
    return row;
};

const createFlag = async (
    sql: Sql,
    input: CreateFlagInput,
): Promise<FeatureFlag> => {
    const [row] = (await sql`
        INSERT INTO feature_flags (key, description, enabled, default_value, kill_date)
        VALUES (${input.key}, ${input.description}, ${input.enabled},
                ${input.default_value}, ${input.kill_date ?? null}::timestamptz)
        RETURNING key, description, enabled, default_value, kill_date, archived_at, created_at, updated_at
    `) as unknown as FeatureFlag[];
    return row as FeatureFlag;
};

// PATCH semantics via COALESCE: an omitted field passes null and the
// column keeps its current value. `archived` and `kill_date` are
// three-state (undefined keeps, null clears, a value sets) so they need
// an explicit CASE rather than COALESCE.
const updateFlag = async (
    sql: Sql,
    key: string,
    input: UpdateFlagInput,
): Promise<FeatureFlag | undefined> => {
    const archiveState =
        input.archived === undefined
            ? 'keep'
            : input.archived
              ? 'set'
              : 'clear';
    const killState =
        input.kill_date === undefined
            ? 'keep'
            : input.kill_date === null
              ? 'clear'
              : 'set';
    const [row] = (await sql`
        UPDATE feature_flags SET
            description   = COALESCE(${input.description ?? null}, description),
            enabled       = COALESCE(${input.enabled ?? null}, enabled),
            default_value = COALESCE(${input.default_value ?? null}, default_value),
            archived_at   = CASE ${archiveState}
                                WHEN 'set'   THEN NOW()
                                WHEN 'clear' THEN NULL
                                ELSE archived_at
                            END,
            kill_date     = CASE ${killState}
                                WHEN 'set'   THEN ${input.kill_date ?? null}::timestamptz
                                WHEN 'clear' THEN NULL
                                ELSE kill_date
                            END
        WHERE key = ${key}
        RETURNING key, description, enabled, default_value, kill_date, archived_at, created_at, updated_at
    `) as unknown as FeatureFlag[];
    return row;
};

const deleteFlag = async (sql: Sql, key: string): Promise<void> => {
    await sql`DELETE FROM feature_flags WHERE key = ${key}`;
};

// Replace-all: drop the flag's rules and re-insert the supplied ordered
// set, priority = array index. Caller wraps this in a transaction so the
// flag never observes a half-written rule set.
const replaceRules = async (
    sql: Sql,
    key: string,
    rules: RuleInput[],
): Promise<FeatureFlagRule[]> => {
    await sql`DELETE FROM feature_flag_rules WHERE flag_key = ${key}`;
    const inserted: FeatureFlagRule[] = [];
    for (const [i, rule] of rules.entries()) {
        const [row] = (await sql`
            INSERT INTO feature_flag_rules (id, flag_key, priority, rule_type, conditions, value)
            VALUES (${snowflake()}, ${key}, ${i}, ${rule.rule_type},
                    ${JSON.stringify(rule.conditions)}::jsonb, ${rule.value})
            RETURNING id, flag_key, priority, rule_type, conditions, value, created_at, updated_at
        `) as unknown as FeatureFlagRule[];
        inserted.push(row as FeatureFlagRule);
    }
    return inserted;
};

const insertAudit = async (sql: Sql, input: AuditInput): Promise<void> => {
    await sql`
        INSERT INTO feature_flag_audit (id, flag_key, actor_id, action, before, after)
        VALUES (${snowflake()}, ${input.flagKey}, ${input.actorId}, ${input.action},
                ${input.before === null ? null : JSON.stringify(input.before)}::jsonb,
                ${input.after === null ? null : JSON.stringify(input.after)}::jsonb)
    `;
};

const listAudit = async (
    sql: Sql,
    key: string,
    limit = 100,
): Promise<FeatureFlagAudit[]> => {
    const rows = (await sql`
        SELECT id, flag_key, actor_id, action, before, after, created_at
        FROM feature_flag_audit
        WHERE flag_key = ${key}
        ORDER BY created_at DESC
        LIMIT ${limit}
    `) as unknown as FeatureFlagAudit[];
    return rows;
};

export const featureFlagRepo = {
    listActive,
    listAll,
    findWithRules,
    findFlag,
    createFlag,
    updateFlag,
    deleteFlag,
    replaceRules,
    insertAudit,
    listAudit,
};
