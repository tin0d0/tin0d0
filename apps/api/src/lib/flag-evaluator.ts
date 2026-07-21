import { FlagRuleType } from '@tin0d0/common/types';
import type {
    FeatureFlag,
    FeatureFlagRule,
    FlagConditions,
    UserRole,
} from '@tin0d0/common/types';

// Evaluation context — everything the rules can target. `bucket` is the
// precomputed 0-99 rollout bucket for (userId, flagKey); the service
// hashes it with Web Crypto before calling evaluate so this module stays
// a pure, synchronous, side-effect-free function that's trivial to test.
export type FlagEvalContext = {
    userId: string;
    roles: UserRole[];
    environment: string;
    bucket: number;
};

type Handler = (ctx: FlagEvalContext, cond: FlagConditions) => boolean;

// One predicate per rule type. The `in` checks narrow the conditions
// union to the shape this rule_type guarantees. Adding a rule type is a
// new FlagRuleType value plus one line here — nothing else changes.
const RULE_HANDLERS: Record<FlagRuleType, Handler> = {
    [FlagRuleType.USER]: (ctx, cond) =>
        'user_ids' in cond && cond.user_ids.includes(ctx.userId),
    [FlagRuleType.ROLE]: (ctx, cond) =>
        'roles' in cond && ctx.roles.some((r) => cond.roles.includes(r)),
    [FlagRuleType.PERCENTAGE]: (ctx, cond) =>
        'percentage' in cond && ctx.bucket < cond.percentage,
    [FlagRuleType.ENVIRONMENT]: (ctx, cond) =>
        'environments' in cond && cond.environments.includes(ctx.environment),
};

const ruleMatches = (rule: FeatureFlagRule, ctx: FlagEvalContext): boolean => {
    const handler = RULE_HANDLERS[rule.rule_type];
    if (!handler) return false;
    return handler(ctx, rule.conditions);
};

// The resolved value plus which rule produced it. `matchedRuleId` is null
// when the kill switch or the default answered (no rule matched) — it
// feeds the sampled eval log so "why am I seeing this?" is answerable.
export type FlagEvalResult = {
    value: boolean;
    matchedRuleId: string | null;
};

// Pure flag resolution. `enabled === false` is the global kill switch:
// the flag returns default_value for everyone, skipping all rules.
// Otherwise the first matching rule wins (rules arrive pre-sorted by
// priority); with no match, default_value. The caller loads the flag +
// rules and supplies the context — no I/O here.
export const evaluate = (
    flag: FeatureFlag,
    rules: FeatureFlagRule[],
    ctx: FlagEvalContext,
): FlagEvalResult => {
    if (!flag.enabled)
        return { value: flag.default_value, matchedRuleId: null };
    const matched = rules.find((r) => ruleMatches(r, ctx));
    if (matched) return { value: matched.value, matchedRuleId: matched.id };
    return { value: flag.default_value, matchedRuleId: null };
};
