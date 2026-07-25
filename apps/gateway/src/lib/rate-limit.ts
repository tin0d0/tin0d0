// Pure fixed-window rate limiting. Two buckets per session:
//   - standard: RATE_LIMIT_MAX frames / RATE_LIMIT_WINDOW_MS for every
//     op EXCEPT presence (heartbeats count) — overage closes 4008.
//   - presence: PRESENCE_MAX frames/sec for op 3 only — overage DROPS
//     the frame silently, never closes, because high-frequency cursors
//     are the product and a lossy cursor stream degrades gracefully.
// State lives in DO memory only. Reset-on-hibernation is sound: a
// hibernated session was idle, so its window was empty anyway.

import { RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS } from '@tin0d0/common/gateway';

export const PRESENCE_MAX = 40;
export const PRESENCE_WINDOW_MS = 1_000;

export type BucketState = { windowStart: number; count: number };

export const emptyBucket = (): BucketState => ({ windowStart: 0, count: 0 });

export type BucketHit = { state: BucketState; allowed: boolean };

const hit = (
    state: BucketState,
    now: number,
    max: number,
    windowMs: number,
): BucketHit => {
    if (now - state.windowStart >= windowMs)
        return { state: { windowStart: now, count: 1 }, allowed: true };
    const count = state.count + 1;
    return {
        state: { windowStart: state.windowStart, count },
        allowed: count <= max,
    };
};

export const hitStandard = (state: BucketState, now: number): BucketHit =>
    hit(state, now, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS);

// `gone` tombstones (pointer-leave, disconnect) always pass and consume
// no budget — a clear signal must land even mid-flood, or a peer's
// cursor freezes on every other screen.
export const hitPresence = (
    state: BucketState,
    now: number,
    gone: boolean,
): BucketHit => {
    if (gone) return { state, allowed: true };
    return hit(state, now, PRESENCE_MAX, PRESENCE_WINDOW_MS);
};
