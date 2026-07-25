import { CloseCode, Op } from '@tin0d0/common/gateway';
import { describe, expect, it } from 'vitest';
import { classifyFrame } from '@/lib/frames';

// IDENTIFY carries no token here — visitors are anonymous, so an empty
// object is the entire valid payload.
const identify = JSON.stringify({ op: Op.IDENTIFY, d: {} });
const resume = JSON.stringify({
    op: Op.RESUME,
    d: { session_id: 'abc', seq: 12 },
});
const heartbeat = JSON.stringify({ op: Op.HEARTBEAT, d: null });
const cursor = JSON.stringify({
    op: Op.PRESENCE_UPDATE,
    d: { x: 0.5, y: 0.25 },
});

describe('decode errors (4002)', () => {
    it('rejects garbage', () => {
        expect(classifyFrame('not json{{', true)).toEqual({
            close: CloseCode.DECODE_ERROR,
        });
    });

    it('rejects binary frames', () => {
        expect(classifyFrame(new ArrayBuffer(4), true)).toEqual({
            close: CloseCode.DECODE_ERROR,
        });
    });

    it('rejects non-object JSON', () => {
        for (const raw of ['42', '"str"', 'null', '[1,2]']) {
            expect(classifyFrame(raw, true)).toEqual({
                close: CloseCode.DECODE_ERROR,
            });
        }
    });
});

describe('unknown opcode / malformed d (4001)', () => {
    it('rejects unknown ops', () => {
        for (const op of [5, 99]) {
            expect(
                classifyFrame(JSON.stringify({ op, d: null }), true),
            ).toEqual({ close: CloseCode.UNKNOWN_OPCODE });
        }
        // Server-only ops are unknown coming FROM a client.
        expect(
            classifyFrame(JSON.stringify({ op: Op.HELLO, d: {} }), true),
        ).toEqual({ close: CloseCode.UNKNOWN_OPCODE });
        expect(classifyFrame(JSON.stringify({ d: null }), true)).toEqual({
            close: CloseCode.UNKNOWN_OPCODE,
        });
    });

    it('rejects the ops that were removed with the auth half', () => {
        // Op 4 and 8 no longer exist. A stale client still sending them
        // must get a protocol error, not silent acceptance.
        for (const op of [4, 8]) {
            expect(classifyFrame(JSON.stringify({ op, d: {} }), true)).toEqual({
                close: CloseCode.UNKNOWN_OPCODE,
            });
        }
    });

    it('rejects a payload invalid for its op', () => {
        expect(
            classifyFrame(JSON.stringify({ op: Op.HEARTBEAT, d: 'x' }), true),
        ).toEqual({ close: CloseCode.UNKNOWN_OPCODE });
        expect(
            classifyFrame(
                JSON.stringify({ op: Op.RESUME, d: { session_id: 'a' } }),
                false,
            ),
        ).toEqual({ close: CloseCode.UNKNOWN_OPCODE });
    });
});

describe('cursor coordinates', () => {
    it('accepts normalised coordinates and the gone tombstone', () => {
        expect(classifyFrame(cursor, true)).toHaveProperty('frame');
        expect(
            classifyFrame(
                JSON.stringify({
                    op: Op.PRESENCE_UPDATE,
                    d: { x: 0, y: 1, gone: true },
                }),
                true,
            ),
        ).toHaveProperty('frame');
    });

    it('rejects coordinates outside 0–1 rather than clamping them', () => {
        // A hostile client must not be able to park a peer's cursor off
        // the page, so this is a protocol error and not a silent fixup.
        for (const d of [
            { x: -0.1, y: 0.5 },
            { x: 0.5, y: 1.4 },
            { x: 42, y: 0 },
        ]) {
            expect(
                classifyFrame(
                    JSON.stringify({ op: Op.PRESENCE_UPDATE, d }),
                    true,
                ),
            ).toEqual({ close: CloseCode.UNKNOWN_OPCODE });
        }
    });

    it('rejects non-finite coordinates', () => {
        // NaN and Infinity do not survive JSON — they serialise to null,
        // which the shape check rejects on type alone.
        expect(
            classifyFrame(
                JSON.stringify({
                    op: Op.PRESENCE_UPDATE,
                    d: { x: Number.NaN, y: 0.5 },
                }),
                true,
            ),
        ).toEqual({ close: CloseCode.UNKNOWN_OPCODE });
    });
});

describe('pre-identify gate (4003)', () => {
    it('allows heartbeat, identify and resume before identify', () => {
        expect(classifyFrame(heartbeat, false)).toHaveProperty('frame');
        expect(classifyFrame(identify, false)).toHaveProperty('frame');
        expect(classifyFrame(resume, false)).toHaveProperty('frame');
    });

    it('closes 4003 on a cursor frame before identify', () => {
        expect(classifyFrame(cursor, false)).toEqual({
            close: CloseCode.NOT_AUTHENTICATED,
        });
    });
});

describe('already authenticated (4005)', () => {
    it('closes 4005 on identify or resume after identify', () => {
        expect(classifyFrame(identify, true)).toEqual({
            close: CloseCode.ALREADY_AUTHENTICATED,
        });
        expect(classifyFrame(resume, true)).toEqual({
            close: CloseCode.ALREADY_AUTHENTICATED,
        });
    });

    it('still allows heartbeats and cursors after identify', () => {
        expect(classifyFrame(heartbeat, true)).toHaveProperty('frame');
        expect(classifyFrame(cursor, true)).toHaveProperty('frame');
    });
});
