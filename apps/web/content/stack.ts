/* The tools section. `orbit` picks which ring a tool rides — 0 is the
   inner (close, used daily) ring, 1 the outer. */

export type Tool = {
    name: string;
    kind: string;
    note: string;
    orbit: 0 | 1;
};

export const tools: readonly Tool[] = [
    {
        name: 'TypeScript',
        kind: 'Language',
        note: 'Strict, no any, most days.',
        orbit: 0,
    },
    {
        name: 'C++',
        kind: 'Language',
        note: 'When it has to be fast and close to the metal.',
        orbit: 0,
    },
    {
        name: 'Rust',
        kind: 'Language',
        note: 'When it has to be fast and I want to sleep at night.',
        orbit: 0,
    },
    {
        name: 'Python',
        kind: 'Language',
        note: 'Scripts, data, anything I want working in ten minutes.',
        orbit: 0,
    },
    {
        name: 'React',
        kind: 'Interface',
        note: 'With as little state as I can get away with.',
        orbit: 1,
    },
    {
        name: 'Cloudflare',
        kind: 'Runtime',
        note: 'Workers everywhere. No cold starts, global by default.',
        orbit: 1,
    },
    {
        name: 'Postgres',
        kind: 'Data',
        note: 'No ORM. The SQL is the interesting part.',
        orbit: 1,
    },
    {
        name: 'Redis',
        kind: 'Data',
        note: 'Caches, queues, and anything that should not touch disk.',
        orbit: 1,
    },
    {
        name: 'Kafka',
        kind: 'Data',
        note: 'When events need a log rather than a delivery.',
        orbit: 1,
    },
    {
        name: 'Tailwind',
        kind: 'Styling',
        note: 'Tokens first, arbitrary values when the design earns it.',
        orbit: 1,
    },
] as const;
