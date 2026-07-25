import { ProjectStatus } from './types';

/* The spine of the site. Every project is one exit line in the
   convergence diagram on the home page and a full page at /work/<slug>.

   `curve` is that exit line's index, top to bottom. Adding a project
   means adding an object and bumping the curves below it — the diagram
   reads the count and spaces itself, so nothing else has to change. */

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
    /** The live app. Omitted for things no longer up — the "go there"
     *  affordance disappears rather than linking nowhere. */
    url?: string;
    status: ProjectStatus;
    /** Which exit line of the convergence diagram this project owns,
     *  top to bottom. Must be unique and contiguous from 0. */
    curve: number;
    year: number;
    role: string;
    stack: string[];
    links: ProjectLink[];
    body: ProjectSection[];
};

export const projects: readonly Project[] = [
    {
        slug: 'local-universe',
        name: 'local universe',
        tagline: 'the multiplayer layer of the internet',
        summary:
            'a browser client that puts other people on the page with you — proximity voice, live cursors, and comments anchored to anything on the site. works on pages nobody built it for.',
        url: 'https://localuniverse.io',
        status: ProjectStatus.LIVE,
        curve: 0,
        year: 2022,
        role: 'founder & ceo',
        stack: ['typescript', 'webrtc', 'spatial audio', 'browser client'],
        links: [{ label: 'visit', href: 'https://localuniverse.io' }],
        body: [
            {
                heading: 'why',
                paragraphs: [
                    'the web is the biggest shared space we have and you are alone on every page of it. everyone you know might be reading the same article, watching the same stream, or stuck on the same checkout, and none of you would ever know.',
                    'every attempt to fix that has meant getting the site to add it. that does not scale — there are too many sites, and none of them are going to build you a voice channel.',
                ],
            },
            {
                heading: 'how it works',
                paragraphs: [
                    'the client draws a layer over whatever page you are on and connects you peer-to-peer to everyone else standing on it. audio is spatial, so a conversation across the room stays out of the way until you walk into it.',
                    'comments anchor to elements rather than to urls, so they survive the page moving around underneath them, and they land on sites that have never heard of us — youtube, netflix, twitch, wikipedia, notion.',
                    'ghost mode is the important half of the feature. being visible everywhere by default would be a surveillance product, so presence is something you switch on.',
                ],
            },
            {
                heading: 'where it is',
                paragraphs: [
                    'live, and the longest-running thing here — 50,000+ people and 20,000+ sites connected.',
                ],
            },
        ],
    },
    {
        slug: 'demotek',
        name: 'demotek',
        tagline: 'estimating and takeoff for demolition contractors',
        summary:
            'a full estimating platform — measure plans in the browser, price scopes against real assemblies, and ship a branded proposal the same day.',
        url: 'https://demotek.com',
        status: ProjectStatus.LIVE,
        curve: 1,
        year: 2026,
        role: 'founder & ceo',
        stack: [
            'typescript',
            'react',
            'hono',
            'cloudflare workers',
            'postgres',
        ],
        links: [
            { label: 'visit', href: 'https://demotek.com' },
            { label: 'book a demo', href: 'https://demotek.com/book-a-demo' },
        ],
        body: [
            {
                heading: 'the problem',
                paragraphs: [
                    'demolition estimating still runs on spreadsheets and printed plans. a single bid can take a week, and the number at the bottom is only as good as the least careful cell in the sheet.',
                    'the work is genuinely hard to model: scopes overlap, crews and disposal are priced by completely different units, and every change ripples through the whole estimate.',
                ],
            },
            {
                heading: 'the approach',
                paragraphs: [
                    'everything is a node in a graph. takeoffs feed assemblies, assemblies feed crews and disposal, and the bid total is just the last node in the chain. change a measurement and the whole estimate re-solves.',
                    'the editor is the product. it runs entirely in the browser against a typed api on cloudflare workers, so it is fast everywhere without a server per region.',
                ],
            },
            {
                heading: 'what i built',
                paragraphs: [
                    'the whole thing, end to end — the plan viewer and measurement tools, the circuit-graph estimator, the api and its permission model, and the marketing site.',
                ],
            },
        ],
    },
    {
        slug: 'odyssey',
        name: 'odyssey',
        tagline: 'gaming clips, one thumb at a time',
        summary:
            'a vertical, swipe-through feed for gaming clips — upload, transcode, and scroll. ran for a couple of years and is now switched off.',
        status: ProjectStatus.ARCHIVED,
        curve: 2,
        year: 2021,
        role: 'solo',
        stack: ['python', 'django', 'aws', 'postgresql'],
        links: [],
        body: [
            {
                heading: 'what it was',
                paragraphs: [
                    'clip sites at the time were built like youtube: a grid of thumbnails you had to choose from. clips are short enough that choosing is the expensive part, so odyssey threw the grid away and gave you one clip at a time, full screen, swipe for the next.',
                ],
            },
            {
                heading: 'how it worked',
                paragraphs: [
                    'django on aws. uploads went to s3, transcoding ran out of band so the poster was not stuck waiting on a video, and the feed was a ranked queue rather than a page of results — which is the part that makes an endless scroll feel endless.',
                ],
            },
            {
                heading: 'why it stopped',
                paragraphs: [
                    'hosting video is expensive and a clip site is only worth anything once a lot of people are already posting to it. i did not get it there, and it was not worth paying to keep the lights on. archived rather than pretending otherwise.',
                ],
            },
        ],
    },
    {
        slug: 'roth-calculator',
        name: 'roth calculator',
        tagline: 'should you convert, or not',
        summary:
            'a single-purpose calculator for roth conversions: put in your situation, find out whether moving money out of a traditional retirement account actually pays.',
        url: 'https://investing-helper.vercel.app',
        status: ProjectStatus.LIVE,
        curve: 3,
        year: 2025,
        role: 'solo',
        stack: ['typescript', 'next.js', 'vercel'],
        links: [
            { label: 'visit', href: 'https://investing-helper.vercel.app' },
        ],
        body: [
            {
                heading: 'why',
                paragraphs: [
                    'a roth conversion is a real maths question with a real answer, and every tool that would answer it wanted an account, an advisor, or an email address first. this one is a page with some inputs on it.',
                ],
            },
        ],
    },
    {
        slug: 'hummingbirds-farm',
        name: 'hummingbirds farm',
        tagline: 'a little farm tended by one ginormous person',
        summary:
            'the web presence for a one-and-a-half acre no-till farm — the story, the methods, what is growing, and where to find it at market.',
        url: 'https://hummingbirds.farm',
        status: ProjectStatus.LIVE,
        curve: 4,
        year: 2025,
        role: 'design and build',
        stack: ['typescript', 'next.js', 'vercel'],
        links: [{ label: 'visit', href: 'https://hummingbirds.farm' }],
        body: [
            {
                heading: 'why',
                paragraphs: [
                    'a farm this size does not need a platform, a booking system or a cms. it needs somewhere that says what is growing, how it is grown, and which market to find it at — and it needs the photographs to look good.',
                ],
            },
            {
                heading: 'how it works',
                paragraphs: [
                    'static pages and a photo gallery that runs season by season, so the site reads as a record of the farm rather than a brochure that was true once.',
                ],
            },
        ],
    },
];

export const projectBySlug = (slug: string): Project | undefined =>
    projects.find((project) => project.slug === slug);
