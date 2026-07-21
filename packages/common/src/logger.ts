// Shared logger every process uses — the api Worker, the gateway, the
// logs ingest Worker, anything else. One API surface, one log shape, one
// destination table.
//
// The transport is configurable so each process picks the cheapest path:
//
//   - In a Worker that can talk to Postgres directly (api, logs ingest),
//     the writer is `dbWriter(sql)` — a multi-row INSERT.
//   - In a process that can't reach Postgres directly, the writer is
//     `httpWriter({ url, token })` — a fire-and-forget HTTPS POST to the
//     logs-ingest Worker (apps/logs).
//
// Every log call ALSO writes to console.log/console.warn/console.error so
// the Worker/container log surface keeps a floor copy. We never lose a
// line because the writer failed.
//
// Production properties this module owns:
//
//   - Non-blocking: log(...) never awaits anything. The hot path never
//     pays for a flush.
//   - Bounded memory: buffer is capped at MAX_BUFFER_LINES; once full,
//     oldest lines are dropped (and a `[logger] dropped N lines`
//     console.warn fires so the loss is visible).
//   - Batched: flushes every FLUSH_INTERVAL_MS or when the buffer reaches
//     FLUSH_THRESHOLD lines.
//   - Fail-soft: writer rejection is caught and console.warn'd; the lines
//     are dropped (not retried indefinitely) so a wedged downstream can't
//     pile up memory.
//   - Cross-environment: works in Workers (no setInterval keepalive) and
//     Node containers (setInterval pumps every FLUSH_INTERVAL_MS). Workers
//     callers should also wire `flushNow()` into `executionCtx.waitUntil`
//     so in-flight lines survive isolate teardown.

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export type LogLine = {
    id: string; // snowflake at write time, minted by the caller's config
    source: string;
    level: LogLevel;
    event: string;
    tag: string | null;
    fields: Record<string, unknown>;
    document_id: string | null;
    ts: string; // ISO-8601, UTC
};

export type LogWriter = (lines: LogLine[]) => Promise<void>;

export type LoggerConfig = {
    /** Producer identifier — 'api', 'gateway', etc. */
    source: string;
    /** Async transport. Receives the batch; rejection → lines dropped. */
    writer: LogWriter;
    /**
     * Snowflake-style id minter. Each process owns its own — keeps `id`
     * strictly increasing per writer, which the admin viewer's `since_id`
     * pagination depends on.
     */
    mintId: () => string;
    /**
     * Optional. When set, EVERY log line is also written to console (in
     * addition to the writer). Default true.
     */
    mirrorToConsole?: boolean;
};

// Tunables. Picked so a bursty 200-line burst generates one flush; a
// steady-state slow stream flushes ~twice a second.
const FLUSH_INTERVAL_MS = 500;
const FLUSH_THRESHOLD = 50;
const MAX_BUFFER_LINES = 2000;

export type Logger = {
    debug: (event: string, fields?: LogFields) => void;
    info: (event: string, fields?: LogFields) => void;
    warn: (event: string, fields?: LogFields) => void;
    error: (event: string, fields?: LogFields) => void;
    /**
     * Drain whatever is buffered through the writer right now. Callers in
     * Workers should `ctx.waitUntil(logger.flushNow())` at the end of a
     * request so in-flight lines survive the isolate teardown.
     */
    flushNow: () => Promise<void>;
};

// Fields passed by callers. We pull a few well-known keys (`tag`,
// `document_id`) out of the bag and onto the LogLine columns so the admin
// viewer's filters hit indexes instead of scanning JSONB.
export type LogFields = Record<string, unknown> & {
    tag?: string | number;
    document_id?: string;
};

const writeLineToConsole = (line: LogLine): void => {
    const parts: string[] = [`[${line.source}/${line.event}]`];
    if (line.tag) parts.push(`tag=${line.tag}`);
    for (const [k, v] of Object.entries(line.fields)) {
        if (v === undefined) continue;
        const s =
            typeof v === 'string' && /\s/.test(v)
                ? `"${v.replace(/"/g, '\\"')}"`
                : String(v);
        parts.push(`${k}=${s}`);
    }
    const message = parts.join(' ');
    if (line.level === 'error') console.error(message);
    else if (line.level === 'warn') console.warn(message);
    else console.log(message);
};

export const createLogger = (config: LoggerConfig): Logger => {
    const mirror = config.mirrorToConsole ?? true;
    const buffer: LogLine[] = [];
    let dropped = 0;
    let timer: ReturnType<typeof setInterval> | null = null;

    const enqueue = (level: LogLevel, event: string, raw: LogFields): void => {
        const { tag, document_id, ...rest } = raw;
        const line: LogLine = {
            id: config.mintId(),
            source: config.source,
            level,
            event,
            tag: tag !== undefined ? String(tag) : null,
            fields: rest,
            document_id: document_id ?? null,
            ts: new Date().toISOString(),
        };
        if (mirror) writeLineToConsole(line);

        // Bounded buffer. Past MAX_BUFFER_LINES we drop the OLDEST entries
        // (so the most recent context survives a backed-up writer). A
        // periodic warn keeps the loss visible.
        if (buffer.length >= MAX_BUFFER_LINES) {
            buffer.shift();
            dropped += 1;
            if (dropped % 100 === 1) {
                console.warn(
                    `[logger] buffer full, dropped ${dropped} old lines`,
                );
            }
        }
        buffer.push(line);

        if (buffer.length >= FLUSH_THRESHOLD) {
            // Fire-and-forget flush; never awaited from the hot path.
            void flushNow();
        }
        startTimerIfNeeded();
    };

    const flushNow = async (): Promise<void> => {
        if (buffer.length === 0) return;
        const batch = buffer.splice(0, buffer.length);
        try {
            await config.writer(batch);
        } catch (err) {
            // Lines are dropped — don't retry indefinitely (that's how a
            // wedged downstream eats all memory). The console.warn + the
            // mirror console line for each entry mean nothing is truly
            // lost; you just have to read the Worker/container log.
            console.warn(
                `[logger] flush failed; dropped ${batch.length} lines`,
                err,
            );
        }
    };

    const startTimerIfNeeded = (): void => {
        // Workers don't keep timers alive across requests, but each
        // request's enqueue() sets one up that fires before the isolate is
        // torn down (or callers wire flushNow into waitUntil). In Node
        // containers the timer persists for the life of the process.
        if (timer) return;
        timer = setInterval(() => {
            void flushNow();
        }, FLUSH_INTERVAL_MS);
        // Don't keep the Node event loop alive for the logger alone. The
        // HTTP server is the lifecycle anchor.
        if (typeof (timer as { unref?: () => void }).unref === 'function') {
            (timer as { unref: () => void }).unref();
        }
    };

    return {
        debug: (event, fields = {}) => enqueue('debug', event, fields),
        info: (event, fields = {}) => enqueue('info', event, fields),
        warn: (event, fields = {}) => enqueue('warn', event, fields),
        error: (event, fields = {}) => enqueue('error', event, fields),
        flushNow,
    };
};

// ── Built-in writers ────────────────────────────────────────────────

/**
 * Multi-row INSERT writer. Used by any process that can talk to Postgres
 * directly (api, logs ingest worker). Caller passes the neon function — we
 * use its second overload (plain SQL string + params array) because the
 * tagged-template form can't take a variable-length VALUES list.
 *
 * One round-trip per flush regardless of batch size.
 */
export const dbWriter =
    (neonSql: NeonFn): LogWriter =>
    async (lines: LogLine[]) => {
        if (lines.length === 0) return;
        // Build "($1,...,$8), ($9,...,$16), ..." with 8 placeholders per
        // row matching the column order in the INSERT below.
        const COLS = 8;
        const placeholders = lines
            .map((_, i) => {
                const base = i * COLS;
                return `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5},$${base + 6},$${base + 7},$${base + 8})`;
            })
            .join(', ');
        const sqlText = `
            INSERT INTO logs (id, source, level, event, tag, fields, document_id, ts)
            VALUES ${placeholders}
        `;
        const params: unknown[] = [];
        for (const line of lines) {
            params.push(
                line.id,
                line.source,
                line.level,
                line.event,
                line.tag,
                JSON.stringify(line.fields),
                line.document_id,
                line.ts,
            );
        }
        await neonSql(sqlText, params);
    };

/**
 * HTTPS POST writer. Used by processes that cannot talk to Postgres
 * directly — they forward through the apps/logs ingest Worker so their own
 * logger code stays trivially simple.
 *
 * Failures bubble up — `createLogger` catches and logs them.
 */
export const httpWriter =
    (config: { url: string; token: string }): LogWriter =>
    async (lines: LogLine[]) => {
        if (lines.length === 0) return;
        const res = await fetch(config.url, {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                authorization: `Bearer ${config.token}`,
            },
            body: JSON.stringify({ lines }),
        });
        if (!res.ok) {
            const detail = await res.text().catch(() => '');
            throw new Error(
                `log_ingest_${res.status}: ${detail.slice(0, 200)}`,
            );
        }
    };

// Minimal callable shape of neon's HTTP function — second overload
// (`(string, params?)`). Kept local so this module doesn't depend on
// @neondatabase/serverless at import time; callers pass their existing
// neon function in.
type NeonFn = (sql: string, params?: unknown[]) => Promise<unknown>;
