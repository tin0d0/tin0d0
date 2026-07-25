import { describe, expect, it } from 'vitest';
import { SEQ_LEASE, nextSeq, type SeqState } from '@/lib/sequence';

describe('nextSeq', () => {
    it('persists once per SEQ_LEASE dispatches', () => {
        let state: SeqState = { seq: 0, reserved: 0 };
        const persists: number[] = [];
        const issued: number[] = [];

        for (let i = 0; i < SEQ_LEASE * 2; i++) {
            const next = nextSeq(state);
            issued.push(next.seq);
            if (next.persist !== undefined) persists.push(next.persist);
            state = { seq: next.seq, reserved: next.reserved };
        }

        // 400 dispatches → exactly two storage writes, at seqs 1 and 201.
        expect(persists).toEqual([SEQ_LEASE, SEQ_LEASE * 2]);
        expect(issued).toEqual(
            Array.from({ length: SEQ_LEASE * 2 }, (_, i) => i + 1),
        );
    });

    it('never reuses a seq after a hibernation wake', () => {
        // Issue a handful of seqs; the lease persisted reserved=200.
        let state: SeqState = { seq: 0, reserved: 0 };
        let persisted = 0;
        const issuedBeforeWake: number[] = [];
        for (let i = 0; i < 5; i++) {
            const next = nextSeq(state);
            issuedBeforeWake.push(next.seq);
            if (next.persist !== undefined) persisted = next.persist;
            state = { seq: next.seq, reserved: next.reserved };
        }
        expect(persisted).toBe(SEQ_LEASE);

        // Wake: memory is gone; the DO re-seeds from the persisted
        // reservation. The next seq jumps PAST the whole lease.
        const woken: SeqState = { seq: persisted, reserved: persisted };
        const next = nextSeq(woken);
        expect(next.seq).toBe(SEQ_LEASE + 1);
        for (const seq of issuedBeforeWake)
            expect(next.seq).toBeGreaterThan(seq);
        // And the wake forced a fresh lease persist.
        expect(next.persist).toBe(SEQ_LEASE * 2);
    });

    it('skips at most SEQ_LEASE numbers on a wake', () => {
        // Worst case: crash right after leasing, before issuing any of
        // the window. seqs 1..200 are lost — exactly SEQ_LEASE.
        let state: SeqState = { seq: 0, reserved: 0 };
        const first = nextSeq(state);
        state = { seq: first.seq, reserved: first.reserved };

        const woken: SeqState = {
            seq: first.persist ?? 0,
            reserved: first.persist ?? 0,
        };
        const next = nextSeq(woken);
        expect(next.seq - first.seq).toBeLessThanOrEqual(SEQ_LEASE);
    });
});
