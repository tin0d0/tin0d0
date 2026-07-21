// Wire-format types for the gateway WebSocket protocol. Shared between
// apps/gateway (the Workers + Durable Objects implementation) and
// @tin0d0/gateway-client (the browser-side client). When the server adds
// a new dispatch event, both halves get type errors until the new
// EventName variant is handled.
//
// Payload shape mirrors Discord's: { op, d, s, t }.
//   - op: integer opcode
//   - d:  data payload (per-op shape)
//   - s:  monotonic sequence number — only present on dispatch (op 0)
//   - t:  event name string — only present on dispatch (op 0)
//
// The s field exists so reconnects can RESUME from the last-seen
// sequence later. RESUME isn't implemented yet; new connections are
// always cold.

import type { User } from './types.js';

// Protocol version. Bump when an op code, payload shape, or close-code
// semantic changes in a way that older clients can't ignore. Old
// clients will get rejected with INVALID_SESSION + a non-resumable
// flag, prompting a refresh-and-reconnect.
//
// The client appends ?v=GATEWAY_VERSION automatically; callers never
// have to know the number.
export const GATEWAY_VERSION = 1;

// --- Opcodes ---

export const Op = {
    DISPATCH: 0,
    HEARTBEAT: 1,
    IDENTIFY: 2,
    PRESENCE_UPDATE: 3,
    SUBSCRIBE_CHANNEL: 4,
    UNSUBSCRIBE_CHANNEL: 5,
    TYPING: 6,
    RESUME: 7,
    HELLO: 10,
    HEARTBEAT_ACK: 11,
    INVALID_SESSION: 12,
} as const;
export type Op = (typeof Op)[keyof typeof Op];

// --- Dispatch event names (the `t` field on op=0 messages) ---

export const EventName = {
    READY: 'READY',
    MESSAGE_CREATE: 'MESSAGE_CREATE',
    MESSAGE_UPDATE: 'MESSAGE_UPDATE',
    MESSAGE_DELETE: 'MESSAGE_DELETE',
    TYPING_START: 'TYPING_START',
    PRESENCE_UPDATE: 'PRESENCE_UPDATE',
} as const;
export type EventName = (typeof EventName)[keyof typeof EventName];

// --- Presence status (mirrors apps/gateway's internal enum) ---

export const PresenceStatus = {
    OFFLINE: 0,
    ONLINE: 1,
    IDLE: 2,
    DND: 3,
    INVISIBLE: 4,
} as const;
export type PresenceStatus =
    (typeof PresenceStatus)[keyof typeof PresenceStatus];

// --- Dispatch payloads (one per EventName) ---

export type ReadyPayload = {
    user: User;
    session_id: string;
    heartbeat_interval: number;
};

export type MessageCreatePayload = {
    channel_id: string;
    message_id: string;
    ts: number;
};

export type MessageUpdatePayload = {
    channel_id: string;
    message_id: string;
};

export type MessageDeletePayload = {
    channel_id: string;
    message_id: string;
};

export type TypingStartPayload = {
    channel_id: string;
    user_id: string;
};

export type PresenceUpdatePayload = {
    user_id: string;
    status: PresenceStatus;
};

// Discriminated union of every dispatch event the server can send.
// New event? Add a new EventName + payload + variant here.
export type Dispatch =
    | {
          op: typeof Op.DISPATCH;
          s: number;
          t: typeof EventName.READY;
          d: ReadyPayload;
      }
    | {
          op: typeof Op.DISPATCH;
          s: number;
          t: typeof EventName.MESSAGE_CREATE;
          d: MessageCreatePayload;
      }
    | {
          op: typeof Op.DISPATCH;
          s: number;
          t: typeof EventName.MESSAGE_UPDATE;
          d: MessageUpdatePayload;
      }
    | {
          op: typeof Op.DISPATCH;
          s: number;
          t: typeof EventName.MESSAGE_DELETE;
          d: MessageDeletePayload;
      }
    | {
          op: typeof Op.DISPATCH;
          s: number;
          t: typeof EventName.TYPING_START;
          d: TypingStartPayload;
      }
    | {
          op: typeof Op.DISPATCH;
          s: number;
          t: typeof EventName.PRESENCE_UPDATE;
          d: PresenceUpdatePayload;
      };

// Map from event name → payload type. Used by the client's typed event
// subscription hook so `useGatewayEvent('MESSAGE_CREATE', payload => ...)`
// gets the right payload shape.
export type EventPayloadMap = {
    [EventName.READY]: ReadyPayload;
    [EventName.MESSAGE_CREATE]: MessageCreatePayload;
    [EventName.MESSAGE_UPDATE]: MessageUpdatePayload;
    [EventName.MESSAGE_DELETE]: MessageDeletePayload;
    [EventName.TYPING_START]: TypingStartPayload;
    [EventName.PRESENCE_UPDATE]: PresenceUpdatePayload;
};

// --- Server → client (everything that isn't a dispatch) ---

export type Hello = {
    op: typeof Op.HELLO;
    d: { heartbeat_interval: number };
};

export type HeartbeatAck = {
    op: typeof Op.HEARTBEAT_ACK;
};

export type InvalidSession = {
    op: typeof Op.INVALID_SESSION;
    d: { resumable: boolean };
};

export type ServerPayload = Hello | HeartbeatAck | InvalidSession | Dispatch;

// --- Client → server ---

export type ClientHeartbeat = {
    op: typeof Op.HEARTBEAT;
    // Last sequence number the client has seen. Server uses this for
    // RESUME and (future) gap detection.
    d: number | null;
};

export type ClientIdentify = {
    op: typeof Op.IDENTIFY;
    d: { token: string; device?: string };
};

export type ClientPresenceUpdate = {
    op: typeof Op.PRESENCE_UPDATE;
    d: { status: PresenceStatus; activity?: string };
};

export type ClientSubscribeChannel = {
    op: typeof Op.SUBSCRIBE_CHANNEL;
    d: { channel_id: string };
};

export type ClientUnsubscribeChannel = {
    op: typeof Op.UNSUBSCRIBE_CHANNEL;
    d: { channel_id: string };
};

export type ClientTyping = {
    op: typeof Op.TYPING;
    d: { channel_id: string };
};

export type ClientPayload =
    | ClientHeartbeat
    | ClientIdentify
    | ClientPresenceUpdate
    | ClientSubscribeChannel
    | ClientUnsubscribeChannel
    | ClientTyping;

// --- Close codes ---

export const CloseCode = {
    NORMAL: 1000,
    AUTHENTICATION_FAILED: 4004,
    HEARTBEAT_TIMEOUT: 4008,
    SESSION_EXPIRED: 4009,
} as const;
export type CloseCode = (typeof CloseCode)[keyof typeof CloseCode];
