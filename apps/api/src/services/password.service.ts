import { scryptAsync } from '@noble/hashes/scrypt';
import { base64urlDecode, base64urlEncode } from '@/lib/base64url';

// OWASP-recommended scrypt params. N is the only knob to tune over time
// — raise it as hardware speeds up. r=8 and p=1 are the standard values
// and shouldn't move without a specific reason.
const CURRENT_PARAMS = { N: 2 ** 17, r: 8, p: 1, dkLen: 32 } as const;
const SALT_LENGTH = 16;

type StoredHash = {
    N: number;
    r: number;
    p: number;
    salt: Uint8Array;
    hash: Uint8Array;
};

const hash = async (password: string): Promise<string> => {
    const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
    const hashed = await scryptAsync(password, salt, CURRENT_PARAMS);
    const { N, r, p } = CURRENT_PARAMS;
    return `scrypt$${N}$${r}$${p}$${base64urlEncode(salt)}$${base64urlEncode(hashed)}`;
};

// Returns ok=false for any failure mode — parse error, format mismatch,
// hash mismatch. Callers never branch on the failure reason; the
// public-facing error is always "invalid email or password".
// needsRehash flags when the stored params are below the current floor
// so the caller can re-hash on successful login.
const verify = async (
    password: string,
    stored: string,
): Promise<{ ok: boolean; needsRehash: boolean }> => {
    const parsed = parseStoredHash(stored);
    if (!parsed) return { ok: false, needsRehash: false };
    const candidate = await scryptAsync(password, parsed.salt, {
        N: parsed.N,
        r: parsed.r,
        p: parsed.p,
        dkLen: parsed.hash.length,
    });
    return {
        ok: constantTimeEqual(candidate, parsed.hash),
        needsRehash: parsed.N < CURRENT_PARAMS.N,
    };
};

const parseStoredHash = (stored: string): StoredHash | null => {
    const parts = stored.split('$');
    if (parts.length !== 6) return null;
    if (parts[0] !== 'scrypt') return null;
    const N = Number(parts[1]);
    const r = Number(parts[2]);
    const p = Number(parts[3]);
    if (!parts[4] || !parts[5]) return null;
    if (!Number.isInteger(N) || !Number.isInteger(r) || !Number.isInteger(p))
        return null;
    return {
        N,
        r,
        p,
        salt: base64urlDecode(parts[4]),
        hash: base64urlDecode(parts[5]),
    };
};

// Constant-time compare — XOR each byte and OR into an accumulator. Equal
// arrays produce diff=0; any mismatched byte sets at least one bit.
const constantTimeEqual = (a: Uint8Array, b: Uint8Array): boolean => {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i += 1) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
    return diff === 0;
};

export const passwordService = { hash, verify };
