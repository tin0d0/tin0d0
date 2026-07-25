'use client';

import {
    CloseCode,
    EventName,
    GATEWAY_VERSION,
    Op,
    RECONNECTABLE,
    type CursorPayload,
    type PresenceSyncPayload,
    type ReadyPayload,
} from '@tin0d0/common/gateway';
import { useEffect, useRef, useState } from 'react';

import { site } from '@/content/site';

export type Peer = {
    sessionId: string;
    x: number;
    y: number;
    at: number;
};

export type Presence = {
    /** null until the socket has actually delivered a number. The
     *  instruments render NOTHING while this is null — a counter stuck on
     *  zero reads as "nobody is ever here", which is worse than an
     *  absent counter. */
    online: number | null;
    visits: number | null;
    peers: Peer[];
};

const CURSOR_HZ = 20;
/** A peer that has not moved in this long is dropped locally. Covers the
 *  case where their `gone` tombstone never arrived — a crashed tab does
 *  not get to say goodbye. */
const PEER_STALE_MS = 12_000;
const RECONNECT_BASE_MS = 1_000;
const RECONNECT_MAX_MS = 30_000;

export const usePresence = (enabled = true): Presence => {
    const [online, setOnline] = useState<number | null>(null);
    const [visits, setVisits] = useState<number | null>(null);
    const [peers, setPeers] = useState<Peer[]>([]);

    // Everything the socket needs across reconnects. Refs rather than
    // state because none of it should trigger a render, and the close
    // handler has to read the freshest values without being re-bound.
    const socket = useRef<WebSocket | null>(null);
    const sessionId = useRef<string | null>(null);
    const resumeUrl = useRef<string | null>(null);
    const seq = useRef(0);
    const attempts = useRef(0);
    const heartbeat = useRef<ReturnType<typeof setInterval> | null>(null);
    const retry = useRef<ReturnType<typeof setTimeout> | null>(null);
    const closed = useRef(false);

    useEffect(() => {
        if (!enabled || typeof window === 'undefined') return;
        closed.current = false;

        const clearHeartbeat = () => {
            if (heartbeat.current) clearInterval(heartbeat.current);
            heartbeat.current = null;
        };

        const send = (payload: unknown) => {
            if (socket.current?.readyState === WebSocket.OPEN)
                socket.current.send(JSON.stringify(payload));
        };

        const connect = () => {
            if (closed.current) return;

            // Resuming reuses the url the server handed us, which carries
            // ?session_id= and routes back to the DO still holding the
            // replay ring. A cold connect goes to the front door.
            const base = resumeUrl.current ?? site.presenceUrl;
            const url = new URL(base);
            url.searchParams.set('v', String(GATEWAY_VERSION));

            let ws: WebSocket;
            try {
                ws = new WebSocket(url.toString());
            } catch {
                scheduleReconnect();
                return;
            }
            socket.current = ws;

            ws.addEventListener('message', (event) => {
                let frame: {
                    op: number;
                    d?: unknown;
                    s?: number;
                    t?: string;
                };
                try {
                    frame = JSON.parse(event.data as string);
                } catch {
                    return;
                }
                if (typeof frame.s === 'number') seq.current = frame.s;
                handle(frame);
            });

            ws.addEventListener('close', (event) => {
                clearHeartbeat();
                socket.current = null;
                setPeers([]);
                // The count is only true while connected. Blanking it
                // means the footer drops the instrument rather than
                // showing a number that stopped being true.
                setOnline(null);
                if (closed.current) return;
                if (RECONNECTABLE[event.code] === false) return;
                scheduleReconnect();
            });

            // 'error' always precedes 'close', so reconnect scheduling
            // lives there alone and this only silences the default noise.
            ws.addEventListener('error', () => {});
        };

        const handle = (frame: { op: number; d?: unknown; t?: string }) => {
            if (frame.op === Op.HELLO) {
                const interval = (frame.d as { heartbeat_interval: number })
                    .heartbeat_interval;
                // First beat lands at a random point inside the interval
                // so a mass reconnect does not arrive as one thundering
                // herd of heartbeats.
                clearHeartbeat();
                heartbeat.current = setInterval(
                    () => send({ op: Op.HEARTBEAT, d: seq.current }),
                    interval,
                );
                setTimeout(
                    () => send({ op: Op.HEARTBEAT, d: seq.current }),
                    interval * Math.random(),
                );

                if (sessionId.current && resumeUrl.current) {
                    send({
                        op: Op.RESUME,
                        d: { session_id: sessionId.current, seq: seq.current },
                    });
                    return;
                }
                send({ op: Op.IDENTIFY, d: {} });
                return;
            }

            // The server can demand an immediate beat when it suspects a
            // half-open socket. Answering is what keeps it from closing.
            if (frame.op === Op.HEARTBEAT) {
                send({ op: Op.HEARTBEAT, d: seq.current });
                return;
            }

            if (frame.op === Op.INVALID_SESSION) {
                // d:false means the replay gap is unrecoverable. Drop the
                // session and identify fresh on the same socket.
                sessionId.current = null;
                resumeUrl.current = null;
                seq.current = 0;
                send({ op: Op.IDENTIFY, d: {} });
                return;
            }

            if (frame.op === Op.RECONNECT) {
                socket.current?.close(4000, 'server asked');
                return;
            }

            if (frame.op !== Op.DISPATCH) return;

            if (frame.t === EventName.READY) {
                const d = frame.d as ReadyPayload;
                sessionId.current = d.session_id;
                resumeUrl.current = d.resume_gateway_url;
                attempts.current = 0;
                setOnline(d.online);
                setVisits(d.visits);
                return;
            }

            if (frame.t === EventName.RESUMED) {
                attempts.current = 0;
                return;
            }

            if (frame.t === EventName.PRESENCE_SYNC) {
                const d = frame.d as PresenceSyncPayload;
                setOnline(d.online);
                setVisits(d.visits);
                return;
            }

            if (frame.t === EventName.PRESENCE_UPDATE) {
                const d = frame.d as CursorPayload;
                setPeers((current) => {
                    const rest = current.filter(
                        (peer) => peer.sessionId !== d.session_id,
                    );
                    if (d.gone) return rest;
                    return [
                        ...rest,
                        {
                            sessionId: d.session_id,
                            x: d.x,
                            y: d.y,
                            at: Date.now(),
                        },
                    ];
                });
            }
        };

        const scheduleReconnect = () => {
            if (closed.current) return;
            // Exponential backoff with jitter. The jitter matters more
            // than the curve: without it every tab that dropped together
            // comes back together.
            const delay = Math.min(
                RECONNECT_BASE_MS * 2 ** attempts.current,
                RECONNECT_MAX_MS,
            );
            attempts.current += 1;
            if (retry.current) clearTimeout(retry.current);
            retry.current = setTimeout(connect, delay * (0.5 + Math.random()));
        };

        connect();

        return () => {
            closed.current = true;
            clearHeartbeat();
            if (retry.current) clearTimeout(retry.current);
            // 1000 tells the server this session is done rather than
            // dropped, so it wipes state instead of holding a replay ring
            // for a tab that is never coming back.
            socket.current?.close(CloseCode.NORMAL, 'leaving');
            socket.current = null;
        };
    }, [enabled]);

    /* Outbound cursor. Throttled to CURSOR_HZ and only sent while the
       socket is open; the tombstone on leave/hide is what stops a peer's
       pointer freezing mid-page on everyone else's screen. */
    useEffect(() => {
        if (!enabled || typeof window === 'undefined') return;
        // A coarse pointer has no hover position worth broadcasting, and
        // touch would send one jump per tap.
        if (!window.matchMedia('(pointer: fine)').matches) return;

        let last = 0;
        const interval = 1000 / CURSOR_HZ;

        const send = (payload: unknown) => {
            if (socket.current?.readyState === WebSocket.OPEN)
                socket.current.send(JSON.stringify(payload));
        };

        const onMove = (event: PointerEvent) => {
            const now = Date.now();
            if (now - last < interval) return;
            last = now;
            send({
                op: Op.PRESENCE_UPDATE,
                d: {
                    x: Math.min(
                        1,
                        Math.max(0, event.clientX / window.innerWidth),
                    ),
                    y: Math.min(
                        1,
                        Math.max(0, event.clientY / window.innerHeight),
                    ),
                },
            });
        };

        const onGone = () =>
            send({ op: Op.PRESENCE_UPDATE, d: { x: 0, y: 0, gone: true } });

        const onVisibility = () => {
            if (document.visibilityState === 'hidden') onGone();
        };

        window.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('pointerleave', onGone);
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            window.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerleave', onGone);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, [enabled]);

    /* Local staleness sweep — covers peers whose tombstone never landed
       because their tab died rather than closed. */
    useEffect(() => {
        if (!enabled) return;
        const timer = setInterval(() => {
            const cutoff = Date.now() - PEER_STALE_MS;
            setPeers((current) => {
                const live = current.filter((peer) => peer.at > cutoff);
                return live.length === current.length ? current : live;
            });
        }, 4_000);
        return () => clearInterval(timer);
    }, [enabled]);

    return { online, visits, peers };
};
