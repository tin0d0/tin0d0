/* The "who is this" copy. Short on purpose — the projects say more than
   a paragraph about me would. */

export type NowRow = {
    what: string;
    where: string;
    since: string;
};

export const bio = {
    greeting: "hey, i'm tino",
    /* Set in italic serif, and the only line on the page that gets to be
       that size. Keep it one sentence. */
    line: 'i make things and put them on the internet.',
    paragraphs: [
        'mostly typescript, react and cloudflare workers. mostly things i wanted to exist and could not find — a bad way to pick a market and a very good way to stay interested.',
        'a few of them grew up and moved out onto their own domains. those are the ones below. go and press the buttons.',
    ],
} as const;

export const now: readonly NowRow[] = [
    {
        what: 'local universe',
        where: 'founder & ceo',
        since: '2022',
    },
    {
        what: 'demotek',
        where: 'founder & ceo',
        since: '2024',
    },
    {
        what: 'detroit, michigan',
        where: 'still here',
        since: 'always',
    },
] as const;
