/* The "who is this" copy. Short on purpose — the projects say more than
   a paragraph about me would. */

/* `when` and `role` are optional so a row can say only what is actually
   known. An empty cell renders as nothing rather than as a placeholder —
   never invent a title or a date to fill the column. */
export type Row = {
    what: string;
    role?: string;
    when?: string;
    /** Filename in public/logos. Rendered as a CSS mask filled with
     *  currentColor, so any source SVG becomes a monochrome silhouette
     *  that inverts with the ground for free — see `.logo-mask`.
     *  Omit it and the row is just type, which is a fine row. */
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

export const now: readonly Row[] = [
    { what: 'local universe', role: 'founder & ceo', when: '2022' },
    { what: 'demotek', role: 'founder & ceo', when: '2024' },
    { what: 'detroit, michigan', role: 'still here', when: 'always' },
] as const;

/* TODO(tino): fill in the titles and years for google and nasa. Left
   blank deliberately — the row renders the name alone rather than a
   made-up role, because a fabricated job title on a public site is a
   much worse bug than a missing one.

   TODO(tino): drop a monochrome michigan-state.svg into public/logos and
   add `logo: 'michigan-state.svg'` below. It is not in simple-icons —
   university marks rarely are — and I am not hand-drawing someone
   else's trademark. Prefer the wordmark or the helmet over the seal:
   the mask flattens everything to one silhouette, so fine interior
   detail is lost either way. */
export const previous: readonly Row[] = [
    { what: 'google', logo: 'google.svg' },
    { what: 'nasa', logo: 'nasa.svg' },
    {
        what: 'michigan state university',
        role: 'computer science & astronomy',
    },
] as const;
