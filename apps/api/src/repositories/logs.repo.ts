import type { NeonQueryFunction } from '@neondatabase/serverless';
import type { LogLine } from '@tin0d0/common/logger';

type Sql = NeonQueryFunction<false, false>;

// Read-side queries for the shared `logs` table. The write path is the
// apps/logs ingest Worker (via @tin0d0/common/logger's dbWriter) — this repo
// never inserts. Filters are dynamic, so these queries use neon's
// (text, params) call form rather than the tagged template; the parameter
// array is built positionally alongside the WHERE clause so values are
// always bound, never interpolated.

export type LogFilters = {
    source?: string;
    event?: string;
    event_prefix?: string;
    document_id?: string;
    tag?: string;
    level?: string;
    q?: string;
};

const SELECT_COLUMNS = `id, source, level, event, tag, fields, document_id, ts`;
const MAX_LIMIT = 500;

// Translate the filter bag into SQL fragments + bound params. `next()`
// returns the placeholder for the value just pushed so callers never track
// indices by hand.
const buildWhere = (filters: LogFilters, params: unknown[]) => {
    const clauses: string[] = [];
    const next = (value: unknown): string => {
        params.push(value);
        return `$${params.length}`;
    };
    if (filters.source) clauses.push(`source = ${next(filters.source)}`);
    if (filters.event) clauses.push(`event = ${next(filters.event)}`);
    if (filters.event_prefix)
        clauses.push(`event LIKE ${next(`${filters.event_prefix}%`)}`);
    if (filters.document_id)
        clauses.push(`document_id = ${next(filters.document_id)}`);
    if (filters.tag) clauses.push(`tag = ${next(filters.tag)}`);
    if (filters.level) clauses.push(`level = ${next(filters.level)}`);
    if (filters.q) clauses.push(`fields::text ILIKE ${next(`%${filters.q}%`)}`);
    return clauses;
};

// History — newest first, paginated by cursor (id < cursor). Fetches one
// extra row to decide whether there's a next page without a count query.
const list = async (
    sql: Sql,
    filters: LogFilters,
    cursor: string | null,
    limit: number,
): Promise<{ items: LogLine[]; next_cursor: string | null }> => {
    const capped = Math.min(Math.max(limit, 1), MAX_LIMIT);
    const params: unknown[] = [];
    const clauses = buildWhere(filters, params);
    if (cursor) {
        params.push(cursor);
        clauses.push(`id < $${params.length}`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    params.push(capped + 1);
    const text = `
        SELECT ${SELECT_COLUMNS} FROM logs
        ${where}
        ORDER BY id DESC
        LIMIT $${params.length}
    `;
    const rows = (await sql(text, params)) as unknown as LogLine[];
    const items = rows.slice(0, capped);
    const next_cursor =
        rows.length > capped ? (items[items.length - 1]?.id ?? null) : null;
    return { items, next_cursor };
};

// Live tail — rows strictly newer than `sinceId`, oldest first so the
// viewer can prepend them in order. Capped hard so a long pause doesn't
// return an unbounded delta.
const since = async (
    sql: Sql,
    sinceId: string,
    filters: LogFilters,
): Promise<LogLine[]> => {
    const params: unknown[] = [];
    const clauses = buildWhere(filters, params);
    params.push(sinceId);
    clauses.push(`id > $${params.length}`);
    const text = `
        SELECT ${SELECT_COLUMNS} FROM logs
        WHERE ${clauses.join(' AND ')}
        ORDER BY id ASC
        LIMIT ${MAX_LIMIT}
    `;
    return (await sql(text, params)) as unknown as LogLine[];
};

export type Facet = { value: string; count: number };

// Distinct source/event values with counts — populates the viewer's filter
// dropdowns from the same data being queried, so there's no static list to
// keep in sync. Capped to the busiest values.
const facets = async (
    sql: Sql,
): Promise<{ sources: Facet[]; events: Facet[] }> => {
    const sources = (await sql`
        SELECT source AS value, COUNT(*)::int AS count
        FROM logs GROUP BY source ORDER BY count DESC LIMIT 50
    `) as unknown as Facet[];
    const events = (await sql`
        SELECT event AS value, COUNT(*)::int AS count
        FROM logs GROUP BY event ORDER BY count DESC LIMIT 100
    `) as unknown as Facet[];
    return { sources, events };
};

export const logsRepo = { list, since, facets };
