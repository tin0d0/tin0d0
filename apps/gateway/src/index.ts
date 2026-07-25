import { CloseCode, GATEWAY_VERSION } from '@tin0d0/common/gateway';
import type { Env } from '@/types/env';

// Re-exported so Wrangler can find them by class_name in wrangler.toml.
// They MUST be exported from the same module as the worker entrypoint.
export { GatewaySession } from '@/durable-objects/gateway-session';
export { VisitorRoom } from '@/durable-objects/visitor-room';

// Browsers cannot read the HTTP status of a failed WebSocket upgrade,
// but they CAN read a close code — so negotiation failures accept the
// upgrade on a throwaway pair (never touching a DO) and immediately
// close with the reason.
const closeUpgrade = (code: number, reason: string): Response => {
    const pair = new WebSocketPair();
    const [client, server] = [pair[0], pair[1]];
    server.accept();
    server.close(code, reason);
    return new Response(null, { status: 101, webSocket: client });
};

// This worker is the only public surface in front of the room, so it
// does its own door check. Browsers set Origin on WebSocket handshakes
// and cannot forge it, which makes this a real boundary against another
// site opening sockets to inflate the count. A missing Origin is a
// non-browser client and is refused.
const originAllowed = (req: Request, env: Env): boolean => {
    const origin = req.headers.get('origin');
    if (!origin) return false;
    return env.ALLOWED_ORIGINS.split(',')
        .map((entry) => entry.trim())
        .filter(Boolean)
        .includes(origin);
};

const handleUpgrade = (
    req: Request,
    env: Env,
): Response | Promise<Response> => {
    if (req.headers.get('upgrade') !== 'websocket')
        return new Response('expected websocket upgrade', { status: 426 });
    if (!originAllowed(req, env))
        return new Response('origin not allowed', { status: 403 });

    const url = new URL(req.url);

    // ?v= is mandatory and must match exactly, so an old cached bundle
    // fails loudly instead of silently mismatching dispatch shapes.
    if (url.searchParams.get('v') !== String(GATEWAY_VERSION)) {
        return closeUpgrade(
            CloseCode.INVALID_API_VERSION,
            `server speaks v${GATEWAY_VERSION}`,
        );
    }
    const encoding = url.searchParams.get('encoding');
    if (encoding !== null && encoding !== 'json') {
        return closeUpgrade(CloseCode.INVALID_API_VERSION, 'json only');
    }

    // ?session_id=<id> (carried by resume_gateway_url) routes back to the
    // same DO instance, where the replay ring still is. Fresh connects
    // mint a new id — randomUUID rather than a snowflake because nothing
    // here is stored in a database or needs to sort by time.
    const sessionId = url.searchParams.get('session_id') ?? crypto.randomUUID();
    const stub = env.GATEWAY_SESSION.get(
        env.GATEWAY_SESSION.idFromName(sessionId),
    );

    const forward = new URL(req.url);
    forward.searchParams.set('sessionId', sessionId);
    return stub.fetch(forward.toString(), req);
};

export default {
    fetch: async (req: Request, env: Env): Promise<Response> => {
        const url = new URL(req.url);
        if (url.pathname === '/' || url.pathname === '/gateway')
            return handleUpgrade(req, env);

        if (url.pathname === '/health') {
            // Binding-presence only. A GET cannot prove a WebSocket
            // upgrade works, so this checks the one thing it can: that
            // the DO namespaces are actually wired, which is what a
            // misconfigured deploy gets wrong.
            const checks = [
                { name: 'session_do', ok: !!env.GATEWAY_SESSION },
                { name: 'room_do', ok: !!env.VISITOR_ROOM },
            ];
            const ok = checks.every((check) => check.ok);
            return Response.json(
                { status: ok ? 'ok' : 'degraded', checks },
                { status: ok ? 200 : 503 },
            );
        }

        return new Response('not found', { status: 404 });
    },
} satisfies ExportedHandler<Env>;
