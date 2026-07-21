import type { NextConfig } from 'next';

const config: NextConfig = {
    reactStrictMode: true,
    // The edge router at apps/edge proxies all non-/app traffic here, so
    // requests arrive with the apex hostname intact. No basePath / asset
    // prefix gymnastics required — Next.js sees its own root.
};

export default config;
