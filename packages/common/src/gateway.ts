// Wire format for the presence gateway. Shared by apps/gateway (Workers
// + Durable Objects) and the site's client hook, so a change to a
// dispatch shape breaks both halves at compile time rather than at 3am.
//
// The protocol is the Discord-style envelope the boilerplate gateway
// speaks — { op, d, s, t } — trimmed to what an anonymous, single-room
// site actually needs. What survived: the envelope, heartbeats, sequence
// numbers, RESUME with a replay ring, and the close-code matrix. What
// did not: tokens, intents, channel subscriptions, member rosters.
//
// Lifecycle:
//   connect ?v=<GATEWAY_VERSION>  → HELLO { heartbeat_interval }
//   → IDENTIFY {}                 → READY { session_id, resume_gateway_url, … }
//   → heartbeat every interval, ACKed with op 11
//   reconnect: open resume_gateway_url, send RESUME { session_id, seq }
//   → RESUMED + replay, or INVALID_SESSION (op 9, d: resumable)

export const GATEWAY_VERSION = 1;

// --- Opcodes ---
//
// Numbering follows the Discord spec, holes included, so the shape stays
// recognisable to anyone who has read that documentation. Spec fidelity
// deliberately overrides the repo's start-at-0-increment-by-1 enum rule.
export const Op = {
    /** An event was dispatched (receive). Carries s + t. */
    DISPATCH: 0,
    /** Keepalive. Client beats with d = last seen seq; the server may
     *  also send op 1 to demand an immediate beat. */
    HEARTBEAT: 1,
    /** Start a session (send). No token — visitors are anonymous. */
    IDENTIFY: 2,
    /** Ephemeral peer state (send): cursor position. Never stored, never
     *  replayed. */
    PRESENCE_UPDATE: 3,
    /** Resume a dropped session (send): { session_id, seq }. */
    RESUME: 6,
    /** Server asks the client to reconnect and resume (receive). */
    RECONNECT: 7,
    /** Session is invalid (receive). d: true → retry RESUME, false →
     *  re-IDENTIFY from scratch. */
    INVALID_SESSION: 9,
    /** First frame after connecting (receive): { heartbeat_interval }. */
    HELLO: 10,
    /** Heartbeat acknowledged (receive). */
    HEARTBEAT_ACK: 11,
} as const;
export type Op = (typeof Op)[keyof typeof Op];

// --- Close codes ---

export const CloseCode = {
    NORMAL: 1000,
    GOING_AWAY: 1001,
    UNKNOWN_ERROR: 4000,
    /** Unknown opcode, or a payload invalid for its opcode. */
    UNKNOWN_OPCODE: 4001,
    /** Malformed frame (not JSON / not an object). */
    DECODE_ERROR: 4002,
    /** Payload sent before IDENTIFY, or the identify deadline elapsed. */
    NOT_AUTHENTICATED: 4003,
    /** A second IDENTIFY on an already-identified socket. */
    ALREADY_AUTHENTICATED: 4005,
    /** RESUME carried a seq ahead of anything the server ever sent. */
    INVALID_SEQ: 4007,
    /** More than RATE_LIMIT_MAX frames in the window. */
    RATE_LIMITED: 4008,
    /** Heartbeats stopped; the session timed out server-side. */
    SESSION_TIMED_OUT: 4009,
    /** Wrong or missing ?v=, or an unsupported encoding. */
    INVALID_API_VERSION: 4012,
} as const;
export type CloseCode = (typeof CloseCode)[keyof typeof CloseCode];

// Whether a well-behaved client should reconnect after a given code.
// Anything not listed (network errors, unknown codes) → reconnect.
export const RECONNECTABLE: Record<number, boolean> = {
    [CloseCode.UNKNOWN_ERROR]: true,
    [CloseCode.UNKNOWN_OPCODE]: true,
    [CloseCode.DECODE_ERROR]: true,
    [CloseCode.NOT_AUTHENTICATED]: true,
    [CloseCode.ALREADY_AUTHENTICATED]: true,
    [CloseCode.INVALID_SEQ]: true,
    [CloseCode.RATE_LIMITED]: true,
    [CloseCode.SESSION_TIMED_OUT]: true,
    [CloseCode.INVALID_API_VERSION]: false,
};

// Sends-per-connection budget. Heartbeats count against it; cursor
// frames do not — op 3 has its own lossy per-second bucket server-side,
// because a high-frequency cursor stream is the feature, not abuse.
export const RATE_LIMIT_MAX = 120;
export const RATE_LIMIT_WINDOW_MS = 60_000;

export const HEARTBEAT_INTERVAL_MS = 41_250;
/** How long a socket may stay silent after connecting before it is
 *  dropped. Generous enough for a slow phone on a bad network. */
export const IDENTIFY_TIMEOUT_MS = 15_000;

// --- Dispatch event names (the `t` field on op 0) ---

export const EventName = {
    READY: 'READY',
    RESUMED: 'RESUMED',
    /** The room's population changed, or the visit counter moved. */
    PRESENCE_SYNC: 'PRESENCE_SYNC',
    /** A peer moved their cursor, or left. */
    PRESENCE_UPDATE: 'PRESENCE_UPDATE',
} as const;
export type EventName = (typeof EventName)[keyof typeof EventName];

// --- Payload shapes ---

/** Cursor coordinates are normalised 0–1 against the viewport, never
 *  pixels: a peer on a 4K monitor and one on a phone have to land in the
 *  same place on each other's screens. */
export type CursorPayload = {
    session_id: string;
    x: number;
    y: number;
    /** A tombstone — pointer left the page, or the session ended. Always
     *  delivered, even mid-flood, or a peer's cursor freezes on screen. */
    gone?: boolean;
};

export type ReadyPayload = {
    session_id: string;
    resume_gateway_url: string;
    online: number;
    visits: number;
};

export type PresenceSyncPayload = {
    online: number;
    visits: number;
};

export type ServerPayload =
    | { op: typeof Op.HELLO; d: { heartbeat_interval: number } }
    | { op: typeof Op.HEARTBEAT_ACK; d: null }
    | { op: typeof Op.RECONNECT; d: null }
    | { op: typeof Op.INVALID_SESSION; d: boolean }
    | {
          op: typeof Op.DISPATCH;
          s: number;
          t: typeof EventName.READY;
          d: ReadyPayload;
      }
    | {
          op: typeof Op.DISPATCH;
          s: number;
          t: typeof EventName.RESUMED;
          d: null;
      }
    | {
          op: typeof Op.DISPATCH;
          s: number;
          t: typeof EventName.PRESENCE_SYNC;
          d: PresenceSyncPayload;
      }
    | {
          op: typeof Op.DISPATCH;
          s: number;
          t: typeof EventName.PRESENCE_UPDATE;
          d: CursorPayload;
      };

export type ClientPayload =
    | { op: typeof Op.HEARTBEAT; d: number | null }
    | { op: typeof Op.IDENTIFY; d: Record<string, unknown> }
    | {
          op: typeof Op.PRESENCE_UPDATE;
          d: { x: number; y: number; gone?: boolean };
      }
    | { op: typeof Op.RESUME; d: { session_id: string; seq: number } };
