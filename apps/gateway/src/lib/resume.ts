// Pure RESUME verdict. Three inputs, three outcomes:
//   - clientSeq ahead of anything ever issued  → close 4007 (the client
//     is lying or talking to the wrong session)
//   - clientSeq below floorSeq                 → op 9 d:false (pruned
//     events are unrecoverable; re-IDENTIFY + REST refetch)
//   - otherwise                                → replay rows > clientSeq
//
// floorSeq is the highest PRUNED seq, raised on every ring prune.
// Contiguity of the replay rows is deliberately NOT required: presence
// dispatches consume real seqs but never land in the ring, so gaps
// between rows above the floor are expected and carry no lost data.

export type ResumeVerdict = 'resume' | 'invalid_seq' | 'invalid_session';

export const resumeVerdict = (input: {
    clientSeq: number;
    currentSeq: number;
    floorSeq: number;
}): ResumeVerdict => {
    if (input.clientSeq > input.currentSeq) return 'invalid_seq';
    if (input.clientSeq < input.floorSeq) return 'invalid_session';
    return 'resume';
};

// Fixed-width keys so lexicographic storage order == numeric order.
export const replayKey = (seq: number): string =>
    `replay:${seq.toString().padStart(12, '0')}`;
