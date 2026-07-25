// Numeric parity table. Every opcode and close code is asserted
// LITERALLY: the protocol promises the Discord numbering, holes
// included, and a refactor that renumbers an enum must fail here — not
// in a client three deploys later.
//
// The auth and channel halves of the boilerplate protocol are gone
// (anonymous visitors, one room), so this file also pins the holes those
// left behind: nothing may quietly reoccupy op 4, 5 or 8.

import {
    CloseCode,
    EventName,
    Op,
    RATE_LIMIT_MAX,
    RATE_LIMIT_WINDOW_MS,
    RECONNECTABLE,
} from '@tin0d0/common/gateway';
import { describe, expect, it } from 'vitest';

describe('opcodes', () => {
    it('matches the Discord numbering exactly', () => {
        expect(Op.DISPATCH).toBe(0);
        expect(Op.HEARTBEAT).toBe(1);
        expect(Op.IDENTIFY).toBe(2);
        expect(Op.PRESENCE_UPDATE).toBe(3);
        expect(Op.RESUME).toBe(6);
        expect(Op.RECONNECT).toBe(7);
        expect(Op.INVALID_SESSION).toBe(9);
        expect(Op.HELLO).toBe(10);
        expect(Op.HEARTBEAT_ACK).toBe(11);
    });

    it('leaves the dropped ops as holes', () => {
        const ops = Object.values(Op);
        // 4 and 8 were channel subscriptions and member requests; 5 is
        // Discord's own hole. None may be reused for something new.
        expect(ops).not.toContain(4);
        expect(ops).not.toContain(5);
        expect(ops).not.toContain(8);
    });
});

describe('close codes', () => {
    it('matches the Discord numbering exactly', () => {
        expect(CloseCode.NORMAL).toBe(1000);
        expect(CloseCode.GOING_AWAY).toBe(1001);
        expect(CloseCode.UNKNOWN_ERROR).toBe(4000);
        expect(CloseCode.UNKNOWN_OPCODE).toBe(4001);
        expect(CloseCode.DECODE_ERROR).toBe(4002);
        expect(CloseCode.NOT_AUTHENTICATED).toBe(4003);
        expect(CloseCode.ALREADY_AUTHENTICATED).toBe(4005);
        expect(CloseCode.INVALID_SEQ).toBe(4007);
        expect(CloseCode.RATE_LIMITED).toBe(4008);
        expect(CloseCode.SESSION_TIMED_OUT).toBe(4009);
        expect(CloseCode.INVALID_API_VERSION).toBe(4012);
    });

    it('keeps the holes, including the ones auth left behind', () => {
        const codes = Object.values(CloseCode);
        expect(codes).not.toContain(4006);
        expect(codes).not.toContain(4010);
        expect(codes).not.toContain(4011);
        // 4004 was AUTHENTICATION_FAILED and 4013/4014 were the intent
        // rejections. There is nothing left to authenticate or to gate.
        expect(codes).not.toContain(4004);
        expect(codes).not.toContain(4013);
        expect(codes).not.toContain(4014);
    });
});

describe('RECONNECTABLE', () => {
    it('covers every close code that can reach a client', () => {
        const reachable = Object.values(CloseCode).filter(
            (code) =>
                code !== CloseCode.NORMAL && code !== CloseCode.GOING_AWAY,
        );
        for (const code of reachable) {
            expect(RECONNECTABLE).toHaveProperty(String(code));
        }
    });

    it('marks exactly the fatal codes as non-reconnectable', () => {
        // A version mismatch is the one thing retrying cannot fix — the
        // bundle has to change first.
        expect(RECONNECTABLE[CloseCode.INVALID_API_VERSION]).toBe(false);

        expect(RECONNECTABLE[CloseCode.UNKNOWN_ERROR]).toBe(true);
        expect(RECONNECTABLE[CloseCode.UNKNOWN_OPCODE]).toBe(true);
        expect(RECONNECTABLE[CloseCode.DECODE_ERROR]).toBe(true);
        expect(RECONNECTABLE[CloseCode.NOT_AUTHENTICATED]).toBe(true);
        expect(RECONNECTABLE[CloseCode.ALREADY_AUTHENTICATED]).toBe(true);
        expect(RECONNECTABLE[CloseCode.INVALID_SEQ]).toBe(true);
        expect(RECONNECTABLE[CloseCode.RATE_LIMITED]).toBe(true);
        expect(RECONNECTABLE[CloseCode.SESSION_TIMED_OUT]).toBe(true);
    });
});

describe('dispatch events', () => {
    it('carries only the four the site actually sends', () => {
        expect(Object.values(EventName).sort()).toEqual([
            'PRESENCE_SYNC',
            'PRESENCE_UPDATE',
            'READY',
            'RESUMED',
        ]);
    });
});

describe('rate limit constants', () => {
    it('keeps the Discord budget', () => {
        expect(RATE_LIMIT_MAX).toBe(120);
        expect(RATE_LIMIT_WINDOW_MS).toBe(60_000);
    });
});
