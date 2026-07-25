// Cross-references the DO classes so cross-DO RPC calls (e.g.
// `env.VISITOR_ROOM.get(id).join(...)`) carry the right method
// signatures. The classes are imported via `import type` so no circular
// runtime dependency is introduced.

import type { GatewaySession } from '@/durable-objects/gateway-session';
import type { VisitorRoom } from '@/durable-objects/visitor-room';

export type Env = {
    /** One DO per live socket. Owns the WebSocket, the sequence counter
     *  and the replay ring. */
    GATEWAY_SESSION: DurableObjectNamespace<GatewaySession>;
    /** Exactly one instance, addressed by name. Owns who is here and how
     *  many have been. */
    VISITOR_ROOM: DurableObjectNamespace<VisitorRoom>;

    /** Absolute ws(s):// base of this deployment, baked into READY's
     *  resume_gateway_url so clients resume against the same edge. */
    GATEWAY_PUBLIC_URL: string;

    /** Comma-separated origin allowlist. Anything else is refused the
     *  upgrade — this worker is the only public surface here, so it does
     *  its own door check. */
    ALLOWED_ORIGINS: string;
};
