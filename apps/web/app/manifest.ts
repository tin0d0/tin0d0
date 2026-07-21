import type { MetadataRoute } from 'next';

import { site } from '@/content/site';

const manifest = (): MetadataRoute.Manifest => ({
    name: site.name,
    short_name: site.name,
    description: site.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#05060b',
    theme_color: '#05060b',
});

export default manifest;
