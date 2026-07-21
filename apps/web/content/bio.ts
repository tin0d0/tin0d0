/* The "who is flying this" section. Placeholder copy — rewrite freely,
   the shapes are what the components depend on. */

export type Epoch = {
    year: string;
    label: string;
    note: string;
};

export type Telemetry = {
    label: string;
    value: string;
    unit?: string;
};

export const bio = {
    // Each string is its own line so the masked line-reveal has explicit,
    // serializable lines to animate.
    statement: ['I make things', 'and put them', 'on the internet'],
    paragraphs: [
        'Mostly TypeScript, React and Cloudflare Workers. Mostly things I wanted to exist and could not find — a bad way to pick a market and a very good way to stay interested.',
        'A few of them grew up and moved out onto their own domains. Those are the ones on the shelf. Go and press the buttons.',
    ],
} as const;

export const epochs: readonly Epoch[] = [
    {
        year: '2018',
        label: 'Ignition',
        note: 'Started shipping web software for a living.',
    },
    {
        year: '2021',
        label: 'Staging',
        note: 'Went full-stack TypeScript and never went back.',
    },
    {
        year: '2024',
        label: 'Orbit',
        note: 'Moved everything onto Workers. No cold starts, global by default.',
    },
    {
        year: '2026',
        label: 'Now',
        note: 'A small fleet of things, all flown solo.',
    },
] as const;

export const telemetry: readonly Telemetry[] = [
    { label: 'Making since', value: '2018' },
    { label: 'Things shipped', value: '5' },
    { label: 'Language', value: 'TypeScript' },
    { label: 'Based in', value: 'DET', unit: 'ET' },
] as const;
