import { describe, expect, it } from 'vitest';
import { replayKey, resumeVerdict } from '@/lib/resume';

describe('resumeVerdict', () => {
    it('closes invalid_seq when the client is ahead of the server', () => {
        expect(
            resumeVerdict({ clientSeq: 150, currentSeq: 100, floorSeq: 0 }),
        ).toBe('invalid_seq');
        expect(
            resumeVerdict({ clientSeq: 101, currentSeq: 100, floorSeq: 0 }),
        ).toBe('invalid_seq');
    });

    it('invalidates the session below the prune floor', () => {
        expect(
            resumeVerdict({ clientSeq: 10, currentSeq: 100, floorSeq: 50 }),
        ).toBe('invalid_session');
        expect(
            resumeVerdict({ clientSeq: 49, currentSeq: 100, floorSeq: 50 }),
        ).toBe('invalid_session');
    });

    it('resumes at or above the floor, up to the current seq', () => {
        expect(
            resumeVerdict({ clientSeq: 50, currentSeq: 100, floorSeq: 50 }),
        ).toBe('resume');
        expect(
            resumeVerdict({ clientSeq: 75, currentSeq: 100, floorSeq: 50 }),
        ).toBe('resume');
        expect(
            resumeVerdict({ clientSeq: 100, currentSeq: 100, floorSeq: 50 }),
        ).toBe('resume');
        expect(
            resumeVerdict({ clientSeq: 0, currentSeq: 0, floorSeq: 0 }),
        ).toBe('resume');
    });

    it('tolerates ephemeral holes — no contiguity requirement', () => {
        // Presence dispatches consumed seqs 52/54/56 without replay
        // rows. The verdict only depends on floor and current — the
        // gaps are expected and resumable.
        const ringSeqs = [51, 53, 55, 57];
        const verdict = resumeVerdict({
            clientSeq: 51,
            currentSeq: 57,
            floorSeq: 50,
        });
        expect(verdict).toBe('resume');
        // Replay would send exactly the surviving rows after clientSeq.
        const replayed = ringSeqs.filter(
            (seq) => replayKey(seq) > replayKey(51),
        );
        expect(replayed).toEqual([53, 55, 57]);
    });

    it('flips to invalid_session once a prune raises the floor', () => {
        const before = resumeVerdict({
            clientSeq: 55,
            currentSeq: 200,
            floorSeq: 0,
        });
        expect(before).toBe('resume');
        // The ring pruned everything through seq 100 → floor 100.
        const after = resumeVerdict({
            clientSeq: 55,
            currentSeq: 200,
            floorSeq: 100,
        });
        expect(after).toBe('invalid_session');
    });
});

describe('replayKey', () => {
    it('zero-pads to 12 so lexicographic order is numeric order', () => {
        expect(replayKey(7)).toBe('replay:000000000007');
        expect(replayKey(123456)).toBe('replay:000000123456');
        // The classic lexicographic trap: 9 vs 10.
        expect(replayKey(9) < replayKey(10)).toBe(true);
        expect(replayKey(99) < replayKey(100)).toBe(true);
    });
});
