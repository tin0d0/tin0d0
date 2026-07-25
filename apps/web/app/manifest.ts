import type { MetadataRoute } from 'next';

import { site } from '@/content/site';

const manifest = (): MetadataRoute.Manifest => ({
    name: site.name,
    short_name: site.name,
    description: site.description,
    start_url: '/',
    display: 'standalone',
    // Paper, since that is the default ground. Raw hex because a
    // manifest is JSON and cannot read a CSS token — these two values
    // have to be kept in step with `.paper` in globals.css by hand.
    background_color: '#f1eee7',
    theme_color: '#f1eee7',
    icons: [{ src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' }],
});

export default manifest;
