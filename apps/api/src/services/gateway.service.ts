import type { Context } from 'hono';
import type { AppEnv } from '@/types/app-env';

// Type-safe wrapper around the cross-worker DO bindings. The bindings
// themselves are untyped (the DO classes live in apps/gateway and we
// don't import across the package boundary), but every call site goes
// through this service so the contract is enforced in one place.
//
// Keep these signatures in sync with the public RPC surface in
// apps/gateway/src/durable-objects/*.ts. If a method drifts, this is
// the file that catches it at code review.

type ChannelEvent =
    | {
          type: 'message:created';
          channelId: string;
          messageId: string;
          ts: number;
      }
    | { type: 'message:edited'; channelId: string; messageId: string }
    | { type: 'message:deleted'; channelId: string; messageId: string };

type ChannelTopicStub = {
    publish: (event: ChannelEvent) => Promise<void>;
    subscribe: (userId: string) => Promise<void>;
    unsubscribe: (userId: string) => Promise<void>;
    subscriberCount: () => Promise<number>;
};

const channelTopic = (
    c: Context<AppEnv>,
    channelId: string,
): ChannelTopicStub =>
    c.env.CHANNEL_TOPIC.get(
        c.env.CHANNEL_TOPIC.idFromName(channelId),
    ) as unknown as ChannelTopicStub;

// Fire-and-forget convenience: wraps publish in waitUntil so REST
// handlers don't block on fanout. The HTTP response goes back as soon
// as the DB write commits; the broadcast catches up after.
const publishChannelEvent = (
    c: Context<AppEnv>,
    channelId: string,
    event: ChannelEvent,
): void => {
    c.executionCtx.waitUntil(channelTopic(c, channelId).publish(event));
};

export const gatewayService = {
    channelTopic,
    publishChannelEvent,
};
