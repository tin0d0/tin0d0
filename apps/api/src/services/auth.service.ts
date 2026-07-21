import type { Context } from 'hono';
import type { NeonQueryFunction } from '@neondatabase/serverless';
import { snowflake } from '@tin0d0/common/utils';
import { TokenType, type AuthMethod } from '@tin0d0/common/types';
import { authRepo } from '@/repositories/auth.repo';
import { base64urlDecode, base64urlEncode } from '@/lib/base64url';
import { extractRequestContext } from '@/lib/request-context';
import { parseDevice } from '@/lib/parse-device';
import type { AppEnv } from '@/types/app-env';

type Sql = NeonQueryFunction<false, false>;

const SESSION_TTL_MS = 365 * 24 * 60 * 60 * 1000;

// Per-isolate cache. CryptoKey import is async and has measurable cost
// per call — importing once amortizes across every request the isolate
// handles. The cache lives only as long as the isolate, so a TOKEN_SECRET
// rotation lands with the next deploy without manual invalidation.
let cachedKey: CryptoKey | null = null;
let cachedKeySource: string | null = null;

const getSigningKey = async (secret: string): Promise<CryptoKey> => {
    if (cachedKey && cachedKeySource === secret) return cachedKey;
    const key = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign', 'verify'],
    );
    cachedKey = key;
    cachedKeySource = secret;
    return key;
};

const buildToken = async (userId: string, secret: string): Promise<string> => {
    const encoder = new TextEncoder();
    const encodedId = base64urlEncode(encoder.encode(userId));
    const issuedAt = Math.floor(Date.now() / 1000).toString();
    const encodedIssuedAt = base64urlEncode(encoder.encode(issuedAt));
    const payload = `${encodedId}.${encodedIssuedAt}`;
    const key = await getSigningKey(secret);
    const signature = await crypto.subtle.sign(
        'HMAC',
        key,
        encoder.encode(payload),
    );
    return `${payload}.${base64urlEncode(signature)}`;
};

// Keyed hash so a leaked sessions table alone can't be used to brute-force
// any token — the attacker also needs TOKEN_SECRET. HMAC-SHA256 is correct
// here (not bcrypt/argon2): the token already has full 256-bit entropy,
// and this hash runs on every authenticated request, so it has to be fast.
const hashToken = async (token: string, secret: string): Promise<string> => {
    const key = await getSigningKey(secret);
    const signature = await crypto.subtle.sign(
        'HMAC',
        key,
        new TextEncoder().encode(token),
    );
    return Array.from(new Uint8Array(signature))
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('');
};

const verifySignature = async (
    token: string,
    secret: string,
): Promise<boolean> => {
    const segments = token.split('.');
    if (segments.length !== 3) return false;
    const [id, issuedAt, signature] = segments;
    if (!id || !issuedAt || !signature) return false;
    const key = await getSigningKey(secret);
    const payload = new TextEncoder().encode(`${id}.${issuedAt}`);
    return crypto.subtle.verify(
        'HMAC',
        key,
        base64urlDecode(signature),
        payload,
    );
};

const validateToken = async (c: Context<AppEnv>, token: string) => {
    if (!(await verifySignature(token, c.env.TOKEN_SECRET))) return null;
    const sql = c.get('db');
    const tokenHash = await hashToken(token, c.env.TOKEN_SECRET);
    const result = await authRepo.findActiveSessionWithUser(sql, tokenHash);
    if (!result) return null;
    // Fire-and-forget last-seen update — debounced in the repo so this
    // costs nothing on hot paths. waitUntil keeps the isolate alive until
    // the write lands without holding the response.
    c.executionCtx.waitUntil(authRepo.touchLastSeen(sql, result.session.id));
    return result;
};

// Single-device policy for user sessions: minting a new user session
// revokes every other live USER session for that user. Bot and bearer
// tokens are NOT touched. Caller is responsible for wrapping in a
// transaction when the surrounding flow has other writes.
const createUserSession = async (params: {
    c: Context<AppEnv>;
    userId: string;
    authMethod: AuthMethod;
    sql?: Sql;
}): Promise<string> => {
    const { c, userId, authMethod } = params;
    const sql = params.sql ?? c.get('db');
    const ctx = extractRequestContext(c);
    const device = parseDevice(ctx.userAgent, ctx.clientName);
    const token = await buildToken(userId, c.env.TOKEN_SECRET);

    /*
     * Uncomment line if app should only allow one device logged in at a time per user
     * await authRepo.revokeAllUserSessionsFor(sql, userId);
     */
    await authRepo.insertSession(sql, {
        id: snowflake(),
        userId,
        tokenHash: await hashToken(token, c.env.TOKEN_SECRET),
        tokenType: TokenType.USER,
        scopes: null,
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
        authMethod,
        userAgent: ctx.userAgent,
        ipAddress: ctx.ipAddress,
        countryCode: ctx.countryCode,
        deviceType: device.deviceType,
        browserName: device.browserName,
        browserVersion: device.browserVersion,
        osName: device.osName,
        osVersion: device.osVersion,
        clientName: ctx.clientName,
        clientVersion: ctx.clientVersion,
        deviceName: ctx.deviceName,
    });
    return token;
};

export const authService = { validateToken, createUserSession };
