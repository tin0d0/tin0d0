/* What I reach for. A flat list — the old version split these across two
   orbiting rings, which was decoration pretending to be information. */

export type Tool = {
    name: string;
    kind: string;
    note: string;
};

export const tools: readonly Tool[] = [
    {
        name: 'typescript',
        kind: 'language',
        note: 'strict, no any, most days.',
    },
    {
        name: 'react',
        kind: 'interface',
        note: 'with as little state as i can get away with.',
    },
    {
        name: 'cloudflare',
        kind: 'runtime',
        note: 'workers everywhere. no cold starts, global by default.',
    },
    {
        name: 'postgres',
        kind: 'data',
        note: 'no orm. the sql is the interesting part.',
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
        name: 'python',
        kind: 'language',
        note: 'scripts, data, anything i want working in ten minutes.',
    },
    {
        name: 'tailwind',
        kind: 'styling',
        note: 'tokens first, arbitrary values when the design earns it.',
    },
] as const;
