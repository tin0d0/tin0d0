import type { NeonQueryFunction } from '@neondatabase/serverless';
import type {
    AuthMethod,
    DeviceType,
    OAuthScope,
    Session,
    TokenType,
    User,
} from '@tin0d0/common/types';

type Sql = NeonQueryFunction<false, false>;

type InsertSessionParams = {
    id: string;
    userId: string;
    tokenHash: string;
    tokenType: TokenType;
    scopes: OAuthScope[] | null;
    expiresAt: Date;
    authMethod: AuthMethod;
    userAgent: string | null;
    ipAddress: string | null;
    countryCode: string | null;
    deviceType: DeviceType;
    browserName: string | null;
    browserVersion: string | null;
    osName: string | null;
    osVersion: string | null;
    clientName: string | null;
    clientVersion: string | null;
    deviceName: string | null;
};

type ActiveSessionRow = Pick<
    Session,
    'id' | 'user_id' | 'token_type' | 'scopes'
>;

const insertSession = async (sql: Sql, params: InsertSessionParams) => {
    await sql`
        INSERT INTO sessions
            (id, user_id, token_hash, token_type, scopes, expires_at, auth_method,
             user_agent, ip_address, country_code,
             device_type, browser_name, browser_version, os_name, os_version,
             client_name, client_version, device_name)
        VALUES
            (${params.id}, ${params.userId}, ${params.tokenHash},
             ${params.tokenType}, ${params.scopes}, ${params.expiresAt.toISOString()},
             ${params.authMethod},
             ${params.userAgent}, ${params.ipAddress}, ${params.countryCode},
             ${params.deviceType}, ${params.browserName}, ${params.browserVersion},
             ${params.osName}, ${params.osVersion},
             ${params.clientName}, ${params.clientVersion}, ${params.deviceName})
    `;
};

const revokeAllUserSessionsFor = async (sql: Sql, userId: string) => {
    await sql`
        UPDATE sessions
        SET revoked_at = NOW()
        WHERE user_id = ${userId}
          AND token_type = 0
          AND revoked_at IS NULL
    `;
};

const findActiveByTokenHash = async (
    sql: Sql,
    tokenHash: string,
): Promise<ActiveSessionRow | null> => {
    const [row] = await sql`
        SELECT id, user_id, token_type, scopes
        FROM sessions
        WHERE token_hash = ${tokenHash}
          AND revoked_at IS NULL
          AND expires_at > NOW()
    `;
    return (row as ActiveSessionRow | undefined) ?? null;
};

const findActiveSessionWithUser = async (
    sql: Sql,
    tokenHash: string,
): Promise<{ session: ActiveSessionRow; user: User } | null> => {
    const [row] = await sql`
        SELECT
            s.id              AS session_id,
            s.user_id         AS session_user_id,
            s.token_type      AS session_token_type,
            s.scopes          AS session_scopes,
            u.id              AS user_id,
            u.email           AS user_email,
            u.display_name    AS user_display_name,
            u.role            AS user_role,
            u.verified_at     AS user_verified_at,
            u.suspended_until AS user_suspended_until,
            u.disabled_at     AS user_disabled_at,
            u.deleted_at      AS user_deleted_at,
            u.created_at      AS user_created_at,
            u.updated_at      AS user_updated_at
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = ${tokenHash}
          AND s.revoked_at IS NULL
          AND s.expires_at > NOW()
    `;
    if (!row) return null;
    const r = row as Record<string, unknown>;
    return {
        session: {
            id: r.session_id as string,
            user_id: r.session_user_id as string,
            token_type: r.session_token_type as TokenType,
            scopes: r.session_scopes as OAuthScope[] | null,
        },
        user: {
            id: r.user_id as string,
            email: r.user_email as string,
            display_name: r.user_display_name as string,
            role: r.user_role as User['role'],
            verified_at: r.user_verified_at as string | null,
            suspended_until: r.user_suspended_until as string | null,
            disabled_at: r.user_disabled_at as string | null,
            deleted_at: r.user_deleted_at as string | null,
            created_at: r.user_created_at as string,
            updated_at: r.user_updated_at as string,
        },
    };
};

// Debounced — write only when the row is actually stale, so a request-spamming
// client doesn't generate one UPDATE per request.
const touchLastSeen = async (sql: Sql, id: string) => {
    await sql`
        UPDATE sessions
        SET last_seen_at = NOW()
        WHERE id = ${id}
          AND last_seen_at < NOW() - INTERVAL '60 seconds'
    `;
};

export const authRepo = {
    insertSession,
    revokeAllUserSessionsFor,
    findActiveByTokenHash,
    findActiveSessionWithUser,
    touchLastSeen,
};
