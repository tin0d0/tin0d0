// Apex-domain edge router. Receives every request to example.com and
// proxies it to one of two origins based on path. The api.* subdomain
// has its own DNS record pointing at apps/api, so /api/* never reaches
// this worker — there's no /api branch here on purpose.

type EdgeEnv = {
    SPA_ORIGIN: string;
    WEB_ORIGIN: string;
};

const isAppPath = (pathname: string): boolean =>
    pathname === '/app' || pathname.startsWith('/app/');

const proxy = async (req: Request, origin: string): Promise<Response> => {
    const incoming = new URL(req.url);
    const upstream = new URL(incoming.pathname + incoming.search, origin);
    // Forward the original request body, method, and headers verbatim.
    // The Host header gets rewritten by fetch() to match the upstream.
    return fetch(upstream, req);
};

export default {
    fetch: (req, env) =>
        proxy(
            req,
            isAppPath(new URL(req.url).pathname)
                ? env.SPA_ORIGIN
                : env.WEB_ORIGIN,
        ),
} satisfies ExportedHandler<EdgeEnv>;
