// Sequence leasing. Writing `seq` to storage on every dispatch doubles
// the write load of the hot path, so the DO leases SEQ_LEASE numbers at
// a time: one persisted `seq_reserved` write per 200 dispatches. After
// a hibernation wake the in-memory counter is gone — the DO restarts
// from the persisted reservation (state = { seq: reserved, reserved }),
// jumping forward over at most SEQ_LEASE unissued numbers. Clients only
// require monotonicity, never density, so skipped numbers are free and
// a reused number (which would corrupt resume) is impossible.

export const SEQ_LEASE = 200;

export type SeqState = { seq: number; reserved: number };

// Pure step: returns the next state; `persist` is set iff the caller
// must write the new reservation to storage before sending.
export const nextSeq = (state: SeqState): SeqState & { persist?: number } => {
    const seq = state.seq + 1;
    if (seq <= state.reserved) return { seq, reserved: state.reserved };
    const reserved = seq + SEQ_LEASE - 1;
    return { seq, reserved, persist: reserved };
};
