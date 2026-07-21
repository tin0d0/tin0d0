// Cross-platform Zustand store for the WebSocket gateway. Designed to
// work identically in apps/app (browser, lib.dom WebSocket) and
// apps/mobile (React Native, polyfilled WebSocket).
//
// Platform-specific touchpoints to be aware of when extending:
//
//   - WebSocket: same shape on both, no abstraction needed.
//   - URL / setInterval / setTimeout / Date / Math / JSON: standard.
//   - useEffect lifecycle: same on both.
//   - Background / foreground transitions: NOT handled here. On mobile,
//     the consumer is responsible for calling disconnect() on AppState
//     'background' and connect() on 'active' if you want sockets to
//     close cleanly when the app backgrounds (browser tabs handle this
//     automatically via visibilitychange / pagehide).
//   - Token storage: NOT handled here. The caller passes `token` to
//     connect(). Use @tin0d0/state/storage to load it from localStorage
//     (web) or expo-secure-store (mobile).
//
// If a primitive used inside this file ever DOES diverge between
// platforms, the seam goes here — branch behind a small abstraction in
// this package and provide platform impls in each app's lib/.

import { useEffect } from 'react';
import { create } from 'zustand';
import {
    CloseCode,
    EventName,
    GATEWAY_VERSION,
    Op,
    type ClientPayload,
    type Dispatch,
    type EventPayloadMap,
    type ReadyPayload,
    type ServerPayload,
} from '@tin0d0/common/gateway';

// Connection lifecycle states. Mirrored on the store so components can
// render banners ("connecting…", "reconnecting…") without poking the
// WebSocket directly.
export const ConnectionStatus = {
    DISCONNECTED: 0,
    CONNECTING: 1,
    READY: 2,
    RECONNECTING: 3,
    FAILED: 4,
} as const;
export type ConnectionStatus =
    (typeof ConnectionStatus)[keyof typeof ConnectionStatus];

type EventHandler<E extends EventName> = (payload: EventPayloadMap[E]) => void;
type AnyHandler = (payload: unknown) => void;

type GatewayActions = {
    connect: (config: { url: string; token: string; device?: string }) => void;
    disconnect: () => void;
    setPresence: (
        status: EventPayloadMap[typeof EventName.PRESENCE_UPDATE]['status'],
        activity?: string,
    ) => void;
    subscribeChannel: (channelId: string) => void;
    unsubscribeChannel: (channelId: string) => void;
    sendTyping: (channelId: string) => void;
    on: <E extends EventName>(event: E, handler: EventHandler<E>) => () => void;
};

type GatewayStore = {
    status: ConnectionStatus;
    sessionId: string | null;
    user: ReadyPayload['user'] | null;
    latency: number | null;
    lastSequence: number | null;
    actions: GatewayActions;
};

// Module-level handles that live alongside the store. The Zustand
// store carries serializable state only; the WebSocket, timers, and
// listener registry live here so React Strict Mode's double-invoke
// doesn't accidentally open two sockets or double the heartbeat.
let socket: WebSocket | null = null;
let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let lastHeartbeatSent = 0;
let reconnectAttempt = 0;
let lastConfig: { url: string; token: string; device?: string } | null = null;

const listeners = new Map<EventName, Set<AnyHandler>>();

const emit = <E extends EventName>(
    event: E,
    payload: EventPayloadMap[E],
): void => {
    const set = listeners.get(event);
    if (!set) return;
    for (const handler of set) handler(payload);
};

const send = (payload: ClientPayload): void => {
    if (socket?.readyState !== WebSocket.OPEN) return;
    socket.send(JSON.stringify(payload));
};

// Exponential backoff with jitter; capped at 30s so a stuck server
// doesn't lead to multi-minute waits.
const backoffMs = (attempt: number): number => {
    const base = Math.min(30_000, 1_000 * 2 ** attempt);
    return base + Math.random() * 1_000;
};

const startHeartbeat = (intervalMs: number): void => {
    if (heartbeatTimer) clearInterval(heartbeatTimer);
    heartbeatTimer = setInterval(() => {
        const lastSequence = useGatewayStore.getState().lastSequence;
        lastHeartbeatSent = Date.now();
        send({ op: Op.HEARTBEAT, d: lastSequence });
    }, intervalMs);
};

const stopHeartbeat = (): void => {
    if (!heartbeatTimer) return;
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
};

const handleDispatch = (payload: Dispatch): void => {
    const set = useGatewayStore.setState;
    set({ lastSequence: payload.s });
    switch (payload.t) {
        case EventName.READY:
            reconnectAttempt = 0;
            set({
                status: ConnectionStatus.READY,
                user: payload.d.user,
                sessionId: payload.d.session_id,
            });
            emit(EventName.READY, payload.d);
            return;
        case EventName.MESSAGE_CREATE:
            emit(EventName.MESSAGE_CREATE, payload.d);
            return;
        case EventName.MESSAGE_UPDATE:
            emit(EventName.MESSAGE_UPDATE, payload.d);
            return;
        case EventName.MESSAGE_DELETE:
            emit(EventName.MESSAGE_DELETE, payload.d);
            return;
        case EventName.TYPING_START:
            emit(EventName.TYPING_START, payload.d);
            return;
        case EventName.PRESENCE_UPDATE:
            emit(EventName.PRESENCE_UPDATE, payload.d);
            return;
    }
};

const handleServerPayload = (payload: ServerPayload): void => {
    const set = useGatewayStore.setState;
    switch (payload.op) {
        case Op.HELLO:
            startHeartbeat(payload.d.heartbeat_interval);
            return;
        case Op.HEARTBEAT_ACK:
            set({ latency: Date.now() - lastHeartbeatSent });
            return;
        case Op.INVALID_SESSION:
            socket?.close(CloseCode.SESSION_EXPIRED, 'invalid_session');
            return;
        case Op.DISPATCH:
            handleDispatch(payload);
            return;
    }
};

const openSocket = (): void => {
    if (!lastConfig) return;
    const { url, token, device } = lastConfig;

    // Version is the client's contract — always append ?v=N so the
    // server can dispatch older clients to a compat path or reject
    // them outright. Token + device come from the caller.
    const target = new URL(url);
    target.searchParams.set('v', String(GATEWAY_VERSION));
    target.searchParams.set('token', token);
    if (device) target.searchParams.set('device', device);

    useGatewayStore.setState({
        status:
            reconnectAttempt === 0
                ? ConnectionStatus.CONNECTING
                : ConnectionStatus.RECONNECTING,
    });

    const ws = new WebSocket(target.toString());
    socket = ws;

    ws.addEventListener('message', (event) => {
        if (typeof event.data !== 'string') return;
        let payload: ServerPayload;
        try {
            payload = JSON.parse(event.data);
        } catch {
            return;
        }
        handleServerPayload(payload);
    });

    ws.addEventListener('close', (event) => {
        stopHeartbeat();
        socket = null;

        // Server-side rejection — don't auto-reconnect; the user needs
        // a fresh token first.
        if (
            event.code === CloseCode.AUTHENTICATION_FAILED ||
            event.code === CloseCode.SESSION_EXPIRED
        ) {
            useGatewayStore.setState({
                status: ConnectionStatus.FAILED,
                user: null,
                sessionId: null,
            });
            return;
        }

        if (!lastConfig) {
            useGatewayStore.setState({ status: ConnectionStatus.DISCONNECTED });
            return;
        }
        reconnectAttempt += 1;
        const wait = backoffMs(reconnectAttempt);
        useGatewayStore.setState({ status: ConnectionStatus.RECONNECTING });
        if (reconnectTimer) clearTimeout(reconnectTimer);
        reconnectTimer = setTimeout(openSocket, wait);
    });
};

const closeSocket = (): void => {
    if (reconnectTimer) clearTimeout(reconnectTimer);
    reconnectTimer = null;
    stopHeartbeat();
    if (socket) {
        socket.close(CloseCode.NORMAL, 'client_disconnect');
        socket = null;
    }
    useGatewayStore.setState({
        status: ConnectionStatus.DISCONNECTED,
        user: null,
        sessionId: null,
        latency: null,
        lastSequence: null,
    });
};

const useGatewayStore = create<GatewayStore>()(() => ({
    status: ConnectionStatus.DISCONNECTED,
    sessionId: null,
    user: null,
    latency: null,
    lastSequence: null,
    actions: {
        connect: (config) => {
            // Ignore duplicate connects (StrictMode double-invokes effects)
            if (lastConfig && socket) return;
            lastConfig = config;
            reconnectAttempt = 0;
            openSocket();
        },
        disconnect: () => {
            lastConfig = null;
            reconnectAttempt = 0;
            closeSocket();
        },
        setPresence: (status, activity) => {
            send({ op: Op.PRESENCE_UPDATE, d: { status, activity } });
        },
        subscribeChannel: (channelId) => {
            send({ op: Op.SUBSCRIBE_CHANNEL, d: { channel_id: channelId } });
        },
        unsubscribeChannel: (channelId) => {
            send({ op: Op.UNSUBSCRIBE_CHANNEL, d: { channel_id: channelId } });
        },
        sendTyping: (channelId) => {
            send({ op: Op.TYPING, d: { channel_id: channelId } });
        },
        on: (event, handler) => {
            let set = listeners.get(event);
            if (!set) {
                set = new Set();
                listeners.set(event, set);
            }
            set.add(handler as AnyHandler);
            return () => {
                set?.delete(handler as AnyHandler);
            };
        },
    },
}));

// Granular selector hooks — components subscribe to the narrowest slice
// they need to avoid unnecessary rerenders.
export const useGatewayStatus = () => useGatewayStore((s) => s.status);
export const useGatewayUser = () => useGatewayStore((s) => s.user);
export const useGatewaySession = () => useGatewayStore((s) => s.sessionId);
export const useGatewayLatency = () => useGatewayStore((s) => s.latency);
export const useGatewayActions = () => useGatewayStore((s) => s.actions);

// Subscribe to a specific dispatch event for the component's lifetime.
// Cleanup removes the listener on unmount or dependency change.
export const useGatewayEvent = <E extends EventName>(
    event: E,
    handler: EventHandler<E>,
): void => {
    const { on } = useGatewayActions();
    useEffect(() => {
        const off = on(event, handler);
        return off;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [event, handler, on]);
};
