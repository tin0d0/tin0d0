// --- Enums ---

export const UserRole = {
    MEMBER: 0,
    ADMIN: 1,
    OWNER: 2,
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const USER_ROLE_ITEMS = [
    { value: UserRole.MEMBER, label: 'Member', description: 'Standard access' },
    { value: UserRole.ADMIN, label: 'Admin', description: 'Elevated access' },
    { value: UserRole.OWNER, label: 'Owner', description: 'Full access' },
] as const;

export const TokenType = {
    USER: 0,
    BOT: 1,
    BEARER: 2,
} as const;
export type TokenType = (typeof TokenType)[keyof typeof TokenType];

export const AuthMethod = {
    PASSWORD: 0,
    SSO: 1,
    PASSKEY: 2,
} as const;
export type AuthMethod = (typeof AuthMethod)[keyof typeof AuthMethod];

export const DeviceType = {
    WEB: 0,
    IOS: 1,
    ANDROID: 2,
    DESKTOP: 3,
    UNKNOWN: 4,
} as const;
export type DeviceType = (typeof DeviceType)[keyof typeof DeviceType];

export const DEVICE_TYPE_ITEMS = [
    { value: DeviceType.WEB, label: 'Web', icon: 'globe' },
    { value: DeviceType.IOS, label: 'iOS', icon: 'smartphone' },
    { value: DeviceType.ANDROID, label: 'Android', icon: 'smartphone' },
    { value: DeviceType.DESKTOP, label: 'Desktop', icon: 'monitor' },
    { value: DeviceType.UNKNOWN, label: 'Unknown', icon: 'help-circle' },
] as const;

export const OAuthScope = {
    IDENTIFY: 'identify',
    EMAIL: 'email',
} as const;
export type OAuthScope = (typeof OAuthScope)[keyof typeof OAuthScope];

// --- Models ---

// Account lifecycle is captured by independent timestamp columns
// rather than a single state enum. "Active" is derived: a user is
// active when verified_at is set, deleted_at and disabled_at are null,
// and suspended_until is null or in the past. Use isUserActive() from
// the user repo on the server, or replicate the same check on the
// client when needed.
export type User = {
    id: string;
    email: string;
    display_name: string;
    role: UserRole;
    verified_at: string | null;
    suspended_until: string | null;
    disabled_at: string | null;
    deleted_at: string | null;
    created_at: string;
    updated_at: string;
};

export type Session = {
    id: string;
    user_id: string;
    token_type: TokenType;
    auth_method: AuthMethod;
    scopes: OAuthScope[] | null;
    device_type: DeviceType;
    browser_name: string | null;
    os_name: string | null;
    os_version: string | null;
    client_name: string | null;
    device_name: string | null;
    country_code: string | null;
    last_seen_at: string;
    created_at: string;
};

// --- Generics ---

export type PaginatedResponse<T> = {
    data: T[];
    total: number;
    page: number;
    per_page: number;
};

// --- Feature flags ---
//
// A flag is not a boolean — it's evaluate(key, context) → boolean. The
// server is the single source of truth; clients only ever receive a
// pre-evaluated snapshot ({ key: boolean }) and never decide cohorts
// themselves. Every rule type below is just a different predicate feeding
// that one evaluator. See the Feature Flags section of CLAUDE.md.
//
// Targeting rule kinds. Integer-valued so the DB stores the raw number.
// Adding a kind is a new enum value + one handler line in the evaluator.
// Resource-scoped kinds (a tenant/workspace id, a country, a custom
// claim) follow the same shape — add the variant and a one-line handler.
export const FlagRuleType = {
    USER: 0, // conditions.user_ids — exact user match
    ROLE: 1, // conditions.roles — caller's role
    PERCENTAGE: 2, // conditions.percentage — deterministic 0-99 rollout bucket
    ENVIRONMENT: 3, // conditions.environments — deploy environment name
} as const;
export type FlagRuleType = (typeof FlagRuleType)[keyof typeof FlagRuleType];

export const FLAG_RULE_TYPE_ITEMS = [
    {
        value: FlagRuleType.USER,
        label: 'User',
        description: 'Match specific user IDs',
    },
    {
        value: FlagRuleType.ROLE,
        label: 'Role',
        description: "Match the caller's role",
    },
    {
        value: FlagRuleType.PERCENTAGE,
        label: 'Percentage rollout',
        description: 'Stable rollout to a percentage of users',
    },
    {
        value: FlagRuleType.ENVIRONMENT,
        label: 'Environment',
        description: 'Match the deploy environment',
    },
] as const;

// Rule-shaped conditions, one variant per FlagRuleType. Stored as the
// `conditions` JSONB column; the rule's `rule_type` says which variant
// applies. Shared so the evaluator and the admin editor agree on shape.
export type FlagConditions =
    | { user_ids: string[] }
    | { roles: UserRole[] }
    | { percentage: number }
    | { environments: string[] };

export type FeatureFlag = {
    key: string;
    description: string;
    enabled: boolean;
    default_value: boolean;
    // Intended removal date — flag-debt tracking, not a functional gate.
    // The admin list surfaces flags past this (or old flags with none set).
    kill_date: string | null;
    archived_at: string | null;
    created_at: string;
    updated_at: string;
};

export type FeatureFlagRule = {
    id: string;
    flag_key: string;
    priority: number;
    rule_type: FlagRuleType;
    conditions: FlagConditions;
    value: boolean;
    created_at: string;
    updated_at: string;
};

// Flag plus its ordered rule set — the shape the admin surface reads.
export type FeatureFlagWithRules = FeatureFlag & { rules: FeatureFlagRule[] };

export type FeatureFlagAudit = {
    id: string;
    flag_key: string;
    actor_id: string;
    action: string;
    before: unknown | null;
    after: unknown | null;
    created_at: string;
};

// The pre-evaluated map clients consume. Missing key → treat as false
// (safest default: nothing new shows).
export type FlagSnapshot = Record<string, boolean>;
