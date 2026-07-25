// Pure frame classification — decode + per-op shape + lifecycle gating,
// separated from the DO so the close-code matrix is unit-testable
// without a workerd runtime. The DO trusts the verdict blindly: either a
// typed ClientPayload comes back or the exact close code to send.

import { CloseCode, Op, type ClientPayload } from '@tin0d0/common/gateway';

export type FrameVerdict =
    | { frame: ClientPayload }
    | {
          close:
              | typeof CloseCode.UNKNOWN_OPCODE
              | typeof CloseCode.DECODE_ERROR
              | typeof CloseCode.NOT_AUTHENTICATED
              | typeof CloseCode.ALREADY_AUTHENTICATED;
      };

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

// Coordinates are normalised 0–1. Rejecting out-of-range here rather
// than clamping later means a buggy or hostile client cannot park a
// peer's cursor forty screens off the page.
const validCursor = (d: unknown): boolean => {
    if (!isRecord(d)) return false;
    if (d.gone !== undefined && typeof d.gone !== 'boolean') return false;
    return (
        typeof d.x === 'number' &&
        typeof d.y === 'number' &&
        Number.isFinite(d.x) &&
        Number.isFinite(d.y) &&
        d.x >= 0 &&
        d.x <= 1 &&
        d.y >= 0 &&
        d.y <= 1
    );
};

// Structural validation per opcode — just enough to make the handlers'
// property accesses safe.
const validShape = (op: number, d: unknown): boolean => {
    if (op === Op.HEARTBEAT) return d === null || typeof d === 'number';
    // IDENTIFY carries no token: visitors are anonymous. An empty object
    // is the whole payload, and that is deliberate — there is nothing
    // about a visitor this server wants to be told.
    if (op === Op.IDENTIFY) return isRecord(d);
    if (op === Op.PRESENCE_UPDATE) return validCursor(d);
    if (op === Op.RESUME)
        return (
            isRecord(d) &&
            typeof d.session_id === 'string' &&
            typeof d.seq === 'number'
        );
    return false;
};

const CLIENT_OPS = new Set<number>([
    Op.HEARTBEAT,
    Op.IDENTIFY,
    Op.PRESENCE_UPDATE,
    Op.RESUME,
]);

// Before IDENTIFY the socket has no session — only the keepalive and the
// two session-opening ops are meaningful.
const PRE_IDENTIFY_OPS = new Set<number>([
    Op.HEARTBEAT,
    Op.IDENTIFY,
    Op.RESUME,
]);

export const classifyFrame = (
    raw: string | ArrayBuffer,
    identified: boolean,
): FrameVerdict => {
    if (typeof raw !== 'string') return { close: CloseCode.DECODE_ERROR };

    let parsed: unknown;
    try {
        parsed = JSON.parse(raw);
    } catch {
        return { close: CloseCode.DECODE_ERROR };
    }
    if (!isRecord(parsed)) return { close: CloseCode.DECODE_ERROR };

    const op = parsed.op;
    if (typeof op !== 'number' || !CLIENT_OPS.has(op))
        return { close: CloseCode.UNKNOWN_OPCODE };
    if (!validShape(op, parsed.d)) return { close: CloseCode.UNKNOWN_OPCODE };

    if (!identified && !PRE_IDENTIFY_OPS.has(op))
        return { close: CloseCode.NOT_AUTHENTICATED };
    if (identified && (op === Op.IDENTIFY || op === Op.RESUME))
        return { close: CloseCode.ALREADY_AUTHENTICATED };

    // Safe: op is a known client opcode and d passed its shape check.
    return { frame: parsed as unknown as ClientPayload };
};
