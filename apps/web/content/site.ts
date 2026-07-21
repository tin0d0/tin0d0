/* Site-level constants. Everything here is placeholder-safe — edit the
   values, never the components that read them. */

export const site = {
    url: 'https://tinodore.io',
    // The handle, not the legal name — it is what the navbar, the
    // watermark, the page titles and the copyright line all render.
    name: 'tin0d0',
    wordmark: 'tin0d0',
    // Deliberately not a job title. This is a shelf, not a CV.
    role: 'Maker of things',
    tagline: 'A collection of things I have built',
    description:
        'A shelf of the things tin0d0 has built — what each one is, whether it is still up, and where to go and use it.',
    email: 'tinodore@gmail.com',
    location: 'Detroit, Michigan',
    coordinates: '42.3314 N · 83.0458 W',
    timeZone: 'America/Detroit',
    // Cosmetic. Shows up in the console chrome so the site has a call
    // sign of its own.
    callsign: 'TDR-1',
} as const;
