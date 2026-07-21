import type { MetadataRoute } from 'next';

import { projects } from '@/content/projects';
import { site } from '@/content/site';

const sitemap = (): MetadataRoute.Sitemap => [
    { url: site.url, changeFrequency: 'monthly', priority: 1 },
    {
        url: `${site.url}/colophon`,
        changeFrequency: 'yearly',
        priority: 0.3,
    },
    ...projects.map((project) => ({
        url: `${site.url}/work/${project.slug}`,
        changeFrequency: 'monthly' as const,
        priority: 0.8,
    })),
];

export default sitemap;
