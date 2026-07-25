import { RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS } from '@tin0d0/common/gateway';
import { describe, expect, it } from 'vitest';
import {
    PRESENCE_MAX,
    PRESENCE_WINDOW_MS,
    emptyBucket,
    hitPresence,
    hitStandard,
    type BucketState,
} from '@/lib/rate-limit';

const drainStandard = (state: BucketState, now: number, frames: number) => {
    let current = state;
    let allowed = true;
    for (let i = 0; i < frames; i++) {
        const hit = hitStandard(current, now);
        current = hit.state;
        allowed = hit.allowed;
    }
    return { state: current, allowed };
};

describe('standard bucket', () => {
    it('allows the full budget and trips on frame 121', () => {
        const t0 = 1_000_000;
        const upToMax = drainStandard(emptyBucket(), t0, RATE_LIMIT_MAX);
        expect(upToMax.allowed).toBe(true);

        const over = hitStandard(upToMax.state, t0 + 1);
        expect(over.allowed).toBe(false);
    });

    it('rolls the window over', () => {
        const t0 = 1_000_000;
        const exhausted = drainStandard(emptyBucket(), t0, RATE_LIMIT_MAX + 5);
        expect(exhausted.allowed).toBe(false);

        const afterWindow = hitStandard(
            exhausted.state,
            t0 + RATE_LIMIT_WINDOW_MS,
        );
        expect(afterWindow.allowed).toBe(true);
        expect(afterWindow.state.count).toBe(1);
    });

    it('keeps counting inside the window', () => {
        const t0 = 1_000_000;
        const partial = drainStandard(emptyBucket(), t0, 100);
        const later = hitStandard(partial.state, t0 + RATE_LIMIT_WINDOW_MS - 1);
        expect(later.state.count).toBe(101);
    });
});

describe('presence bucket', () => {
    it('drops frame 41 within a second without closing', () => {
        const t0 = 5_000_000;
        let state = emptyBucket();
        for (let i = 0; i < PRESENCE_MAX; i++) {
            const hit = hitPresence(state, t0, false);
            state = hit.state;
            expect(hit.allowed).toBe(true);
        }
        const over = hitPresence(state, t0 + 1, false);
        expect(over.allowed).toBe(false);
    });

    it('recovers after the second rolls over', () => {
        const t0 = 5_000_000;
        let state = emptyBucket();
        for (let i = 0; i < PRESENCE_MAX + 10; i++) {
            state = hitPresence(state, t0, false).state;
        }
        const next = hitPresence(state, t0 + PRESENCE_WINDOW_MS, false);
        expect(next.allowed).toBe(true);
    });

    it('always passes gone tombstones, even mid-flood', () => {
        const t0 = 5_000_000;
        let state = emptyBucket();
        for (let i = 0; i < PRESENCE_MAX + 10; i++) {
            state = hitPresence(state, t0, false).state;
        }
        expect(hitPresence(state, t0, false).allowed).toBe(false);
        const tombstone = hitPresence(state, t0, true);
        expect(tombstone.allowed).toBe(true);
        // And it consumed no budget.
        expect(tombstone.state).toEqual(state);
    });
});
