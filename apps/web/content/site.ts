/* Site-level constants. Edit the values, never the components that read
   them. Copy here is lowercase on purpose — it is the site's voice, not
   a styling choice, so it lives in the string rather than in a CSS
   text-transform. */

export const site = {
    url: 'https://tin0d0.com',
    name: 'tin0d0',
    wordmark: 'tin0d0',
    role: 'maker of things',
    tagline: 'i make things and put them on the internet',
    description:
        'tino makes things and puts them on the internet. a short list of what they are, whether they are still up, and where to go and use them.',
    email: 'tinodore@gmail.com',
    location: 'detroit, michigan',
    timeZone: 'America/Detroit',
    /* apps/gateway. Must match the custom domain in its wrangler.toml.
       Overridable so `wrangler dev` (ws://localhost:8787) can be pointed
       at locally — see apps/web/.env.example. */
    presenceUrl:
        process.env.NEXT_PUBLIC_PRESENCE_URL ?? 'wss://gateway.tin0d0.com',
} as const;
