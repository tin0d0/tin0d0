import { ProjectStatus, SpectralClass } from './types';

/* The spine of the site. Every project is a star in the constellation on
   the home page and a full page at /work/<slug>.

   Adding or removing one means updating `constellationLines` at the
   bottom too — it joins projects by slug, and a pair naming a slug that
   no longer exists is silently dropped rather than erroring. */

export type ProjectLink = {
    label: string;
    href: string;
};

export type ProjectSection = {
    heading: string;
    paragraphs: string[];
};

export type Project = {
    slug: string;
    name: string;
    tagline: string;
    summary: string;
    /** The live app. Omitted for things that are no longer up — the
     *  "go there" affordance disappears rather than linking nowhere. */
    url?: string;
    repo?: string;
    status: ProjectStatus;
    /** Drives the accent colour, everywhere this project appears. */
    spectral: SpectralClass;
    /** 1–5. Drives star radius, glow strength and card weight. */
    magnitude: number;
    year: number;
    role: string;
    stack: string[];
    /** Position in the constellation's 100 × 60 coordinate space. */
    star: { x: number; y: number };
    links: ProjectLink[];
    body: ProjectSection[];
};

export const projects: readonly Project[] = [
    {
        slug: 'local-universe',
        name: 'Local Universe',
        tagline: 'The multiplayer layer of the internet',
        summary:
            'A browser client that puts other people on the page with you — proximity voice, live cursors, and comments anchored to anything on the site. Works on pages nobody built it for.',
        url: 'https://localuniverse.io',
        status: ProjectStatus.LIVE,
        spectral: SpectralClass.A,
        magnitude: 5,
        year: 2022,
        role: 'Founder & CEO',
        stack: ['TypeScript', 'WebRTC', 'Spatial audio', 'Browser client'],
        star: { x: 34, y: 30 },
        links: [{ label: 'Visit', href: 'https://localuniverse.io' }],
        body: [
            {
                heading: 'Why',
                paragraphs: [
                    'The web is the biggest shared space we have and you are alone on every page of it. Everyone you know might be reading the same article, watching the same stream, or stuck on the same checkout, and none of you would ever know.',
                    'Every attempt to fix that has meant getting the site to add it. That does not scale — there are too many sites, and none of them are going to build you a voice channel.',
                ],
            },
            {
                heading: 'How it works',
                paragraphs: [
                    'The client draws a layer over whatever page you are on and connects you peer-to-peer to everyone else standing on it. Audio is spatial, so a conversation across the room stays out of the way until you walk into it.',
                    'Comments anchor to elements rather than to URLs, so they survive the page moving around underneath them, and they land on sites that have never heard of us — YouTube, Netflix, Twitch, Wikipedia, Notion.',
                    'Ghost Mode is the important half of the feature. Being visible everywhere by default would be a surveillance product, so presence is something you switch on.',
                ],
            },
            {
                heading: 'Where it is',
                paragraphs: [
                    'Live, and the longest-running thing here — 50,000+ people and 20,000+ sites connected.',
                ],
            },
        ],
    },
    {
        slug: 'demotek',
        name: 'Demotek',
        tagline: 'Estimating and takeoff for demolition contractors',
        summary:
            'A full estimating platform — measure plans in the browser, price scopes against real assemblies, and ship a branded proposal the same day.',
        url: 'https://demotek.com',
        status: ProjectStatus.LIVE,
        spectral: SpectralClass.G,
        magnitude: 4,
        year: 2024,
        role: 'Founder & CEO',
        stack: [
            'TypeScript',
            'React',
            'Hono',
            'Cloudflare Workers',
            'Postgres',
        ],
        star: { x: 14, y: 44 },
        links: [
            { label: 'Visit', href: 'https://demotek.com' },
            { label: 'Book a demo', href: 'https://demotek.com/book-a-demo' },
        ],
        body: [
            {
                heading: 'The problem',
                paragraphs: [
                    'Demolition estimating still runs on spreadsheets and printed plans. A single bid can take a week, and the number at the bottom is only as good as the least careful cell in the sheet.',
                    'The work is genuinely hard to model: scopes overlap, crews and disposal are priced by completely different units, and every change ripples through the whole estimate.',
                ],
            },
            {
                heading: 'The approach',
                paragraphs: [
                    'Everything is a node in a graph. Takeoffs feed assemblies, assemblies feed crews and disposal, and the bid total is just the last node in the chain. Change a measurement and the whole estimate re-solves.',
                    'The editor is the product. It runs entirely in the browser against a typed API on Cloudflare Workers, so it is fast everywhere without a server per region.',
                ],
            },
            {
                heading: 'What I built',
                paragraphs: [
                    'The whole thing, end to end — the plan viewer and measurement tools, the circuit-graph estimator, the API and its permission model, and the marketing site.',
                ],
            },
        ],
    },
    {
        slug: 'odyssey',
        name: 'Odyssey',
        tagline: 'Gaming clips, one thumb at a time',
        summary:
            'A vertical, swipe-through feed for gaming clips — upload, transcode, and scroll. Ran for a couple of years and is now switched off.',
        status: ProjectStatus.ARCHIVED,
        spectral: SpectralClass.M,
        magnitude: 3,
        year: 2021,
        role: 'Solo',
        stack: ['Python', 'Django', 'AWS', 'PostgreSQL'],
        star: { x: 54, y: 46 },
        links: [],
        body: [
            {
                heading: 'What it was',
                paragraphs: [
                    'Clip sites at the time were built like YouTube: a grid of thumbnails you had to choose from. Clips are short enough that choosing is the expensive part, so Odyssey threw the grid away and gave you one clip at a time, full screen, swipe for the next.',
                ],
            },
            {
                heading: 'How it worked',
                paragraphs: [
                    'Django on AWS. Uploads went to S3, transcoding ran out of band so the poster was not stuck waiting on a video, and the feed was a ranked queue rather than a page of results — which is the part that makes an endless scroll feel endless.',
                ],
            },
            {
                heading: 'Why it stopped',
                paragraphs: [
                    'Hosting video is expensive and a clip site is only worth anything once a lot of people are already posting to it. I did not get it there, and it was not worth paying to keep the lights on. Archived rather than pretending otherwise.',
                ],
            },
        ],
    },
    {
        slug: 'roth-calculator',
        name: 'Roth Calculator',
        tagline: 'Should you convert, or not',
        summary:
            'A single-purpose calculator for Roth conversions: put in your situation, find out whether moving money out of a traditional retirement account actually pays.',
        url: 'https://investing-helper.vercel.app',
        status: ProjectStatus.LIVE,
        spectral: SpectralClass.O,
        magnitude: 1,
        year: 2025,
        role: 'Solo',
        stack: ['TypeScript', 'Next.js', 'Vercel'],
        star: { x: 74, y: 22 },
        links: [
            { label: 'Visit', href: 'https://investing-helper.vercel.app' },
        ],
        body: [
            {
                heading: 'Why',
                paragraphs: [
                    'A Roth conversion is a real maths question with a real answer, and every tool that would answer it wanted an account, an advisor, or an email address first. This one is a page with some inputs on it.',
                ],
            },
        ],
    },
    {
        slug: 'hummingbirds-farm',
        name: 'Hummingbirds Farm',
        tagline: 'A little farm tended by one GINORMOUS person',
        summary:
            'The web presence for a one-and-a-half acre no-till farm — the story, the methods, what is growing, and where to find it at market.',
        url: 'https://hummingbirds.farm',
        status: ProjectStatus.LIVE,
        spectral: SpectralClass.K,
        magnitude: 1,
        year: 2024,
        role: 'Design and build',
        stack: ['TypeScript', 'Next.js', 'Vercel'],
        star: { x: 92, y: 40 },
        links: [{ label: 'Visit', href: 'https://hummingbirds.farm' }],
        body: [
            {
                heading: 'Why',
                paragraphs: [
                    'A farm this size does not need a platform, a booking system or a CMS. It needs somewhere that says what is growing, how it is grown, and which market to find it at — and it needs the photographs to look good.',
                ],
            },
            {
                heading: 'How it works',
                paragraphs: [
                    'Static pages and a photo gallery that runs season by season, so the site reads as a record of the farm rather than a brochure that was true once.',
                ],
            },
        ],
    },
];

/* Which stars the constellation lines connect, by slug. Order matters
   only for readability; each pair is drawn once. */
export const constellationLines: readonly [string, string][] = [
    ['demotek', 'local-universe'],
    ['local-universe', 'odyssey'],
    ['local-universe', 'roth-calculator'],
    ['odyssey', 'hummingbirds-farm'],
    ['roth-calculator', 'hummingbirds-farm'],
];

export const projectBySlug = (slug: string): Project | undefined =>
    projects.find((project) => project.slug === slug);
