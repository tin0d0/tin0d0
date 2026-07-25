/* The "who is this" copy. Short on purpose — the projects say more than
   a paragraph about me would. */

/* `when` and `role` are optional so a row can say only what is actually
   known. An empty cell renders as nothing rather than as a placeholder —
   never invent a title or a date to fill the column. */
export type Row = {
    what: string;
    /** Shown below `sm` when `what` is too long for a phone row. */
    shortWhat?: string;
    /** Makes the row a link out. Omit and it renders as plain text. */
    href?: string;
    role?: string;
    when?: string;
    /** Filename in public/logos. Rendered as a CSS mask filled with
     *  currentColor, so any source image becomes a monochrome silhouette
     *  that inverts with the ground for free — see `.logo-mask`.
     *
     *  SVG or PNG both work: an alpha-mode mask reads only the alpha
     *  channel, so a transparent-backed PNG masks exactly as well as a
     *  vector and keeps its interior holes. Omit it and the row is just
     *  type, which is a fine row.
     *
     *  A logo takes the place of the date in the left column, so a row
     *  shows one or the other — never both. */
    logo?: string;
};

export const bio = {
    greeting: "hey, i'm tino",
    /* Set in italic serif, and the only line on the page that gets to be
       that size. Keep it one sentence. */
    line: 'i make things and put them on the internet.',
    /* Leads with the class of problem rather than with framework names.
       A headline that opens "typescript, react" describes a toolchain;
       this one describes the work. The tools list further down is where
       framework names belong. */
    paragraphs: [
        'mostly realtime and distributed systems — gateways, peer-to-peer transport, and solvers. mostly things i wanted to exist and could not find: a bad way to pick a market and a very good way to stay interested.',
        'a few of them grew up and moved out onto their own domains. those are the ones below. go and press the buttons.',
    ],
} as const;

/* One row, on purpose. "now" answers what I am doing at this moment,
   and a list of several things is a portfolio, not an answer. Everything
   else lives under `previously` or on the shelf. */
export const now: readonly Row[] = [
    // `when` is kept but not rendered: a logo takes the date column, and
    // a row shows one or the other. Drop `logo` and the year comes back.
    {
        what: 'demotek',
        href: 'https://demotek.com',
        role: 'founder & ceo',
        when: '2026',
        logo: 'demotek.png',
    },
] as const;

/* TODO(tino): add the years. The roles are yours; the dates are still
   blank, and the column renders empty rather than guessing. */
export const previous: readonly Row[] = [
    {
        what: 'google',
        href: 'https://google.com',
        role: 'software engineer',
        logo: 'google.svg',
    },
    {
        what: 'nasa',
        href: 'https://nasa.gov',
        role: 'software engineer',
        logo: 'nasa.png',
    },
    {
        what: 'michigan state university',
        shortWhat: 'mich state uni',
        href: 'https://msu.edu',
        role: 'comp sci & astronomy',
        logo: 'michigan-state.png',
    },
] as const;
