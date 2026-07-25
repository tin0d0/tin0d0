import { DurableObject } from 'cloudflare:workers';
import type { CursorPayload } from '@tin0d0/common/gateway';
import type { Env } from '@/types/env';

/* The room. Exactly one instance for the whole site — the boilerplate
   addressed a presence DO per user, which makes no sense when every
   visitor is anonymous and there is only one page to stand on.

   Owns two facts: who is here right now, and how many have been here
   over the last thirty days. Everything else about a visitor is
   deliberately not known — no id beyond an ephemeral session, no ip, no
   fingerprint, nothing that outlives the socket.

   Address: idFromName('site') */

/** Sessions live in storage, not memory. This DO hibernates whenever the
 *  site is quiet, and an in-memory map would come back empty while the
 *  sockets it describes are still very much open. */
type StoredSession = {
    doId: string;
    joinedAt: number;
};

/** Above this many people, cursor fan-out stops and the room degrades to
 *  a count. n² frames is fine at ten and absurd at two hundred, and the
 *  count is the part anyone actually reads. */
const CURSOR_CAP = 60;

const VISIT_WINDOW_DAYS = 30;
const DAY_MS = 86_400_000;
const PRUNE_INTERVAL_MS = DAY_MS;

const dayKey = (at: number): string =>
    `visits:${new Date(at).toISOString().slice(0, 10)}`;

export class VisitorRoom extends DurableObject<Env> {
    private sessions = new Map<string, StoredSession>();
    private loaded = false;

    private async load(): Promise<void> {
        if (this.loaded) return;
        const saved =
            await this.ctx.storage.get<Record<string, StoredSession>>(
                'sessions',
            );
        if (saved) this.sessions = new Map(Object.entries(saved));
        this.loaded = true;
    }

    private async persist(): Promise<void> {
        await this.ctx.storage.put(
            'sessions',
            Object.fromEntries(this.sessions),
        );
    }

    /** A new session identified. Counts as a visit, and everyone already
     *  here is told the number moved. */
    async join(sessionId: string, doId: string): Promise<PresenceStats> {
        await this.load();
        this.sessions.set(sessionId, { doId, joinedAt: Date.now() });
        await this.persist();

        const key = dayKey(Date.now());
        const today = (await this.ctx.storage.get<number>(key)) ?? 0;
        await this.ctx.storage.put(key, today + 1);

        // The prune alarm is self-perpetuating, but it has to be started
        // once. Setting it unconditionally on the first join is cheaper
        // than tracking whether it is already scheduled.
        if ((await this.ctx.storage.getAlarm()) === null)
            await this.ctx.storage.setAlarm(Date.now() + PRUNE_INTERVAL_MS);

        const stats = await this.stats();
        await this.broadcastStats(stats, sessionId);
        return stats;
    }

    /** A RESUME reattaches an existing session to a live socket without
     *  counting a second visit — a flaky train tunnel is not a visitor. */
    async rejoin(sessionId: string, doId: string): Promise<PresenceStats> {
        await this.load();
        this.sessions.set(sessionId, {
            doId,
            joinedAt: this.sessions.get(sessionId)?.joinedAt ?? Date.now(),
        });
        await this.persist();
        return this.stats();
    }

    async leave(sessionId: string): Promise<void> {
        await this.load();
        if (!this.sessions.delete(sessionId)) return;
        await this.persist();
        // The departing cursor is cleared before the count drops, so a
        // peer never sees a ghost pointer belonging to nobody.
        await this.relayCursor({
            session_id: sessionId,
            x: 0,
            y: 0,
            gone: true,
        });
        await this.broadcastStats(await this.stats());
    }

    async stats(): Promise<PresenceStats> {
        await this.load();
        const buckets = await this.ctx.storage.list<number>({
            prefix: 'visits:',
        });
        let visits = 0;
        for (const count of buckets.values()) visits += count;
        return { online: this.sessions.size, visits };
    }

    /** Fan a peer's cursor out to everyone else. Never echoed back to the
     *  author — they already know where their own pointer is, and the
     *  round trip would make it lag behind the real one. */
    async relayCursor(payload: CursorPayload): Promise<void> {
        await this.load();
        if (this.sessions.size > CURSOR_CAP && !payload.gone) return;
        await this.fanOut(
            (session) => session.pushCursor(payload),
            [payload.session_id],
        );
    }

    private async broadcastStats(
        stats: PresenceStats,
        skip?: string,
    ): Promise<void> {
        await this.fanOut(
            (session) => session.pushStats(stats),
            skip ? [skip] : [],
        );
    }

    /** Calls every live session except the excluded ones, and reaps the
     *  ones that no longer answer. A GatewaySession whose DO is gone or
     *  whose socket died without a close event will reject — that is the
     *  only reliable signal we get, so it is the one we prune on. */
    private async fanOut(
        call: (session: SessionStub) => Promise<void>,
        exclude: string[],
    ): Promise<void> {
        const dead: string[] = [];
        await Promise.all(
            [...this.sessions.entries()].map(([sessionId, session]) => {
                if (exclude.includes(sessionId)) return Promise.resolve();
                const stub = this.env.GATEWAY_SESSION.get(
                    this.env.GATEWAY_SESSION.idFromString(session.doId),
                );
                return call(stub).catch(() => {
                    dead.push(sessionId);
                });
            }),
        );
        if (dead.length === 0) return;
        for (const sessionId of dead) this.sessions.delete(sessionId);
        await this.persist();
    }

    /** Drops visit buckets past the window and reschedules itself. The
     *  counter is a rolling thirty days, so old days have to actually go
     *  away rather than quietly inflating the number forever. */
    async alarm(): Promise<void> {
        const cutoff = dayKey(Date.now() - VISIT_WINDOW_DAYS * DAY_MS);
        const stale = await this.ctx.storage.list<number>({
            prefix: 'visits:',
            end: cutoff,
        });
        if (stale.size > 0) await this.ctx.storage.delete([...stale.keys()]);
        await this.ctx.storage.setAlarm(Date.now() + PRUNE_INTERVAL_MS);
    }
}

export type PresenceStats = {
    online: number;
    visits: number;
};

type SessionStub = {
    pushStats: (stats: PresenceStats) => Promise<void>;
    pushCursor: (payload: CursorPayload) => Promise<void>;
};
