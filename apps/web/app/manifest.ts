import type { MetadataRoute } from 'next';

import { site } from '@/content/site';

const manifest = (): MetadataRoute.Manifest => ({
    name: site.name,
    short_name: site.name,
    description: site.description,
    start_url: '/',
    display: 'standalone',
    // Paper and ink, not the near-black these defaulted to — the splash
    // screen is the first frame of the site and has to be the same
    // poster. Raw hex for the same reason content/types.ts is: the
    // manifest is JSON and cannot read a CSS token.
    background_color: '#f9e9cb',
    theme_color: '#f9e9cb',
    icons: [
        { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
        { src: '/apple-icon.png', type: 'image/png', sizes: '180x180' },
    ],
});

export default manifest;
