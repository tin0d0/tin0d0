import type { Context } from 'hono';
import { ApiError } from '@/lib/api-error';
import { logsRepo, type LogFilters } from '@/repositories/logs.repo';
import type { AppEnv } from '@/types/app-env';

// Read-only admin surface over the `logs` table. Gated by `adminOnly` at
// the route — these handlers assume the caller already cleared the staff
// check. Filters come straight off the query string; the repo binds every
// value as a parameter so there's nothing to sanitize here.

const readFilters = (c: Context<AppEnv>): LogFilters => ({
    source: c.req.query('source'),
    event: c.req.query('event'),
    event_prefix: c.req.query('event_prefix'),
    document_id: c.req.query('document_id'),
    tag: c.req.query('tag'),
    level: c.req.query('level'),
    q: c.req.query('q'),
});

export const listLogs = async (c: Context<AppEnv>) => {
    const cursor = c.req.query('cursor') ?? null;
    const limit = Number(c.req.query('limit') ?? '200');
    const result = await logsRepo.list(
        c.get('db'),
        readFilters(c),
        cursor,
        Number.isFinite(limit) ? limit : 200,
    );
    return c.json(result);
};

export const tailLogs = async (c: Context<AppEnv>) => {
    const sinceId = c.req.param('sinceId');
    if (!sinceId) throw ApiError.badRequest('since_id_required');
    const items = await logsRepo.since(c.get('db'), sinceId, readFilters(c));
    return c.json({ items });
};

export const logFacets = async (c: Context<AppEnv>) => {
    return c.json(await logsRepo.facets(c.get('db')));
};
