import { DurableObject } from 'cloudflare:workers';
import {
    CloseCode,
    EventName,
    HEARTBEAT_INTERVAL_MS,
    IDENTIFY_TIMEOUT_MS,
    Op,
    type CursorPayload,
    type ServerPayload,
} from '@tin0d0/common/gateway';
import { classifyFrame } from '@/lib/frames';
import {
    emptyBucket,
    hitPresence,
    hitStandard,
    type BucketState,
} from '@/lib/rate-limit';
import { replayKey, resumeVerdict } from '@/lib/resume';
import { nextSeq, type SeqState } from '@/lib/sequence';
import type { PresenceStats } from '@/durable-objects/visitor-room';
import type { Env } from '@/types/env';

/* One DO per live socket — per tab, not per person, because there is no
   person here to key on.

   Handshake: the upgrade is accepted cold and HELLO goes out
   immediately. The first meaningful frame must be IDENTIFY or RESUME.
   Unlike the boilerplate this came from, IDENTIFY carries no token and
   verifies nothing — the gate it used to be is now just the moment a
   visitor is counted.

   Durability: everything RESUME needs lives in DO storage, because the
   hibernation API evicts this object between frames as the NORMAL case:
     seq_reserved   high-water mark of the seq lease (see sequence.ts)
     floor_seq      highest pruned seq (the resume floor)
     replay:<seq>   the last REPLAY_CAP dispatches
     sessionId      this DO's own address

   Address: idFromName(sessionId) — resume_gateway_url carries
   ?session_id=<id> so reconnects route back to this instance. */

const ALARM_INTERVAL_MS = 30_000;
const HEARTBEAT_TIMEOUT_MS = HEARTBEAT_INTERVAL_MS * 2;
const HEARTBEAT_REQUEST_AFTER_MS = Math.floor(HEARTBEAT_INTERVAL_MS * 1.4);

const REPLAY_CAP = 256;
const REPLAY_PRUNE_EVERY = 64;

type Attachment = { sessionId: string };

type OutboundDispatch =
    | { t: typeof EventName.READY; d: unknown; store: true }
    | { t: typeof EventName.RESUMED; d: null; store: true }
    | { t: typeof EventName.PRESENCE_SYNC; d: PresenceStats; store: false }
    | { t: typeof EventName.PRESENCE_UPDATE; d: CursorPayload; store: false };

export class GatewaySession extends DurableObject<Env> {
    private lastHeartbeat = Date.now();
    // Seq lease — null until the first dispatch after a wake, then
    // initialised from seq_reserved (jump forward, never reuse).
    private seqState: SeqState | null = null;
    // Rate-limit windows. In-memory reset on hibernation is sound: a
    // hibernated session was idle, so its windows were empty anyway.
    private standardBucket: BucketState = emptyBucket();
    private presenceBucket: BucketState = emptyBucket();

    async fetch(req: Request): Promise<Response> {
        const url = new URL(req.url);
        const sessionId = url.searchParams.get('sessionId');
        if (!sessionId)
            return new Response('sessionId required', { status: 400 });

        const pair = new WebSocketPair();
        const [client, server] = [pair[0], pair[1]];
        this.ctx.acceptWebSocket(server);

        await this.ctx.storage.put('sessionId', sessionId);
        // Identify deadline — the alarm treats a still-unidentified
        // socket as expired and closes it 4003.
        await this.ctx.storage.setAlarm(Date.now() + IDENTIFY_TIMEOUT_MS);

        this.send(server, {
            op: Op.HELLO,
            d: { heartbeat_interval: HEARTBEAT_INTERVAL_MS },
        });

        return new Response(null, { status: 101, webSocket: client });
    }

    async webSocketMessage(
        ws: WebSocket,
        raw: string | ArrayBuffer,
    ): Promise<void> {
        const attachment = ws.deserializeAttachment() as Attachment | null;
        const verdict = classifyFrame(raw, attachment !== null);
        if ('close' in verdict) {
            ws.close(verdict.close, 'protocol violation');
            return;
        }
        const frame = verdict.frame;

        // The standard budget covers every op except cursors, which have
        // their own lossy bucket inside handlePresence. Heartbeats count
        // against it, Discord-exact.
        if (frame.op !== Op.PRESENCE_UPDATE) {
            const budget = hitStandard(this.standardBucket, Date.now());
            this.standardBucket = budget.state;
            if (!budget.allowed) {
                ws.close(CloseCode.RATE_LIMITED, 'rate limited');
                return;
            }
        }

        switch (frame.op) {
            case Op.HEARTBEAT:
                this.lastHeartbeat = Date.now();
                this.send(ws, { op: Op.HEARTBEAT_ACK, d: null });
                return;
            case Op.IDENTIFY:
                await this.handleIdentify(ws);
                return;
            case Op.RESUME:
                await this.handleResume(ws, frame.d);
                return;
            case Op.PRESENCE_UPDATE:
                // classifyFrame guarantees this only arrives identified.
                if (!attachment) return;
                await this.handlePresence(attachment, frame.d);
                return;
        }
    }

    private async handleIdentify(ws: WebSocket): Promise<void> {
        const sessionId = await this.ctx.storage.get<string>('sessionId');
        if (!sessionId) {
            ws.close(CloseCode.UNKNOWN_ERROR, 'no session');
            return;
        }

        // A re-IDENTIFY after op 9 d:false lands on a DO still holding
        // the dead session's state. Start clean — stale replay rows must
        // not leak into the new session's seq space. Fresh DOs have
        // nothing to wipe, so this is safe unconditionally.
        await this.wipeSessionState();

        ws.serializeAttachment({ sessionId } satisfies Attachment);

        const stats = await this.room().join(sessionId, this.ctx.id.toString());

        this.lastHeartbeat = Date.now();
        await this.ctx.storage.setAlarm(Date.now() + ALARM_INTERVAL_MS);

        await this.dispatch(
            {
                t: EventName.READY,
                store: true,
                d: {
                    session_id: sessionId,
                    resume_gateway_url: `${this.env.GATEWAY_PUBLIC_URL}/?session_id=${sessionId}`,
                    online: stats.online,
                    visits: stats.visits,
                },
            },
            ws,
        );
    }

    private async handleResume(
        ws: WebSocket,
        d: { session_id: string; seq: number },
    ): Promise<void> {
        // The DO is addressed by sessionId, so a mismatched claim means
        // the client resumed against the wrong instance. Not resumable,
        // but the SOCKET is fine: op 9 d:false invites a fresh IDENTIFY.
        const sessionId = await this.ctx.storage.get<string>('sessionId');
        if (!sessionId || sessionId !== d.session_id) {
            await this.invalidateSession(ws);
            return;
        }

        const currentSeq = await this.currentSeq();
        const floorSeq = (await this.ctx.storage.get<number>('floor_seq')) ?? 0;
        const verdict = resumeVerdict({
            clientSeq: d.seq,
            currentSeq,
            floorSeq,
        });
        if (verdict === 'invalid_seq') {
            ws.close(CloseCode.INVALID_SEQ, 'invalid seq');
            return;
        }
        if (verdict === 'invalid_session') {
            await this.invalidateSession(ws);
            return;
        }

        ws.serializeAttachment({ sessionId } satisfies Attachment);
        await this.room().rejoin(sessionId, this.ctx.id.toString());

        this.lastHeartbeat = Date.now();
        await this.ctx.storage.setAlarm(Date.now() + ALARM_INTERVAL_MS);

        // Replay the gap before RESUMED, so the client's seq is caught up
        // by the time it is told the session is live again.
        const rows = await this.ctx.storage.list<string>({
            prefix: 'replay:',
            start: replayKey(d.seq + 1),
        });
        for (const payload of rows.values()) ws.send(payload);

        await this.dispatch({ t: EventName.RESUMED, d: null, store: true }, ws);
    }

    private async invalidateSession(ws: WebSocket): Promise<void> {
        await this.wipeSessionState();
        this.send(ws, { op: Op.INVALID_SESSION, d: false });
    }

    private async handlePresence(
        attachment: Attachment,
        d: { x: number; y: number; gone?: boolean },
    ): Promise<void> {
        // Lossy on purpose: over budget, the frame is DROPPED rather than
        // the socket closed. A cursor stream that degrades is fine; one
        // that disconnects you for moving your mouse quickly is not.
        // `gone` tombstones always pass — a peer whose clear frame got
        // rate-limited leaves a pointer frozen on everyone else's screen.
        const budget = hitPresence(
            this.presenceBucket,
            Date.now(),
            Boolean(d.gone),
        );
        this.presenceBucket = budget.state;
        if (!budget.allowed) return;

        await this.room().relayCursor({
            session_id: attachment.sessionId,
            x: d.x,
            y: d.y,
            gone: d.gone,
        });
    }

    /** Inbound from the room: the population or visit count moved. */
    async pushStats(stats: PresenceStats): Promise<void> {
        await this.dispatch({
            t: EventName.PRESENCE_SYNC,
            d: stats,
            store: false,
        });
    }

    /** Inbound from the room: a peer moved or left. */
    async pushCursor(payload: CursorPayload): Promise<void> {
        await this.dispatch({
            t: EventName.PRESENCE_UPDATE,
            d: payload,
            store: false,
        });
    }

    /* Single dispatch helper: seq lease → optional replay row → amortised
       prune → send.

       `store: false` events consume a real seq but never land in the
       ring. That is why resume deliberately does not require the replayed
       rows to be contiguous: gaps above the floor are cursor frames, and
       a cursor from thirty seconds ago is worse than useless. */
    private async dispatch(
        out: OutboundDispatch,
        target?: WebSocket,
    ): Promise<void> {
        const s = await this.leaseSeq();
        const payload = JSON.stringify({
            op: Op.DISPATCH,
            s,
            t: out.t,
            d: out.d,
        });
        if (out.store) {
            await this.ctx.storage.put(replayKey(s), payload);
            await this.maybePrune(s);
        }

        const sockets = target ? [target] : this.ctx.getWebSockets();
        for (const ws of sockets) {
            if (ws.deserializeAttachment() === null && !target) continue;
            ws.send(payload);
        }
    }

    // Amortised ring prune — every REPLAY_PRUNE_EVERY seqs, drop rows
    // older than the cap and raise the resume floor to the highest
    // pruned seq.
    private async maybePrune(s: number): Promise<void> {
        if (s % REPLAY_PRUNE_EVERY !== 0 || s <= REPLAY_CAP) return;
        const stale = await this.ctx.storage.list<string>({
            prefix: 'replay:',
            end: replayKey(s - REPLAY_CAP),
        });
        if (stale.size === 0) return;
        const keys = [...stale.keys()];
        await this.ctx.storage.delete(keys);
        const last = keys[keys.length - 1];
        if (!last) return;
        await this.ctx.storage.put(
            'floor_seq',
            Number(last.slice('replay:'.length)),
        );
    }

    private async leaseSeq(): Promise<number> {
        if (!this.seqState) {
            const reserved =
                (await this.ctx.storage.get<number>('seq_reserved')) ?? 0;
            this.seqState = { seq: reserved, reserved };
        }
        const next = nextSeq(this.seqState);
        this.seqState = { seq: next.seq, reserved: next.reserved };
        if (next.persist !== undefined)
            await this.ctx.storage.put('seq_reserved', next.persist);
        return next.seq;
    }

    // Highest seq this session could have sent. After a wake the exact
    // last-issued number is gone with the memory — the reservation is the
    // safe upper bound.
    private async currentSeq(): Promise<number> {
        if (this.seqState) return this.seqState.seq;
        return (await this.ctx.storage.get<number>('seq_reserved')) ?? 0;
    }

    // Everything a dead session's replay could leak into a new one.
    // Keeps sessionId — a re-IDENTIFY legally reuses it, since the DO is
    // addressed by it.
    private async wipeSessionState(): Promise<void> {
        const stale = await this.ctx.storage.list<string>({
            prefix: 'replay:',
        });
        if (stale.size > 0) await this.ctx.storage.delete([...stale.keys()]);
        await this.ctx.storage.delete(['seq_reserved', 'floor_seq']);
        this.seqState = null;
    }

    private room() {
        return this.env.VISITOR_ROOM.get(
            this.env.VISITOR_ROOM.idFromName('site'),
        );
    }

    private send(ws: WebSocket, payload: ServerPayload): void {
        ws.send(JSON.stringify(payload));
    }

    async webSocketClose(ws: WebSocket, code: number): Promise<void> {
        const attachment = ws.deserializeAttachment() as Attachment | null;
        if (attachment) await this.teardown(attachment);
        // A clean client close invalidates the session: nothing left to
        // resume, so drop all state. The next connect re-seeds sessionId
        // in fetch() and identifies fresh. Server-initiated closes never
        // re-enter this handler, which is why teardown is also called
        // explicitly from alarm().
        if (code !== CloseCode.NORMAL && code !== CloseCode.GOING_AWAY) return;
        await this.ctx.storage.deleteAll();
    }

    private async teardown(attachment: Attachment): Promise<void> {
        await this.room()
            .leave(attachment.sessionId)
            .catch(() => {
                // The room is unreachable. Its own fan-out prune will
                // reap this session the next time it tries to push here.
            });
    }

    // Watchdog with two jobs. Before IDENTIFY it enforces the identify
    // deadline (4003); after it, it nudges half-open sockets with a
    // server-side heartbeat request and tears down sessions that went
    // fully silent — network drops do not reliably fire close events.
    async alarm(): Promise<void> {
        const sockets = this.ctx.getWebSockets();
        if (sockets.length === 0) return;

        const attachment = sockets
            .map((ws) => ws.deserializeAttachment() as Attachment | null)
            .find((a) => a !== null);

        if (!attachment) {
            for (const ws of sockets)
                ws.close(CloseCode.NOT_AUTHENTICATED, 'identify timeout');
            return;
        }

        const idle = Date.now() - this.lastHeartbeat;
        if (idle > HEARTBEAT_TIMEOUT_MS) {
            for (const ws of sockets)
                ws.close(CloseCode.SESSION_TIMED_OUT, 'session timed out');
            await this.teardown(attachment);
            return;
        }
        if (idle > HEARTBEAT_REQUEST_AFTER_MS) {
            // Half-open suspicion — ask for an immediate beat; the next
            // alarm closes 4009 if it never lands.
            const request = JSON.stringify({
                op: Op.HEARTBEAT,
                d: null,
            });
            for (const ws of sockets) ws.send(request);
        }
        await this.ctx.storage.setAlarm(Date.now() + ALARM_INTERVAL_MS);
    }
}
