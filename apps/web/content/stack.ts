/* What I reach for. Ordered by how much of the hard part it does, not
   alphabetically and not by how often it gets typed — the first four
   are the ones that say what kind of engineer this is. */

export type Tool = {
    name: string;
    kind: string;
    note: string;
};

export const tools: readonly Tool[] = [
    {
        name: 'crdts',
        kind: 'distributed state',
        note: 'two people edit the same thing offline and it still converges. no server gets to be the referee.',
    },
    {
        name: 'webrtc',
        kind: 'transport',
        note: 'peer to peer, ice and turn, and audio that gets quieter as you walk away.',
    },
    {
        name: 'durable objects',
        kind: 'runtime',
        note: 'stateful edge. the socket outlives the request, and the state is still there when you come back.',
    },
    {
        name: 'typescript',
        kind: 'language',
        note: 'strict, no any, most days.',
    },
    {
        name: 'rust',
        kind: 'language',
        note: 'when it has to be fast and i want to sleep at night.',
    },
    {
        name: 'c++',
        kind: 'language',
        note: 'when it has to be fast and close to the metal.',
    },
    {
        name: 'postgres',
        kind: 'data',
        note: 'no orm. the sql is the interesting part.',
    },
    {
        name: 'kafka',
        kind: 'data',
        note: 'when events need a log rather than a delivery.',
    },
    {
        name: 'redis',
        kind: 'data',
        note: 'caches, queues, and anything that should not touch disk.',
    },
    {
        name: 'cloudflare',
        kind: 'runtime',
        note: 'workers everywhere. no cold starts, global by default.',
    },
    {
        name: 'react',
        kind: 'interface',
        note: 'with as little state as i can get away with.',
    },
    {
        name: 'python',
        kind: 'language',
        note: 'scripts, data, anything i want working in ten minutes.',
    },
];
