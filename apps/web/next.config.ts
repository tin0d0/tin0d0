import type { NextConfig } from 'next';

const config: NextConfig = {
    reactStrictMode: true,
    // @tin0d0/common ships TypeScript source rather than a build step —
    // it is the wire contract shared with apps/gateway, and a build
    // artefact between the two would just be one more thing to keep in
    // sync. Next has to be told to transpile it.
    transpilePackages: ['@tin0d0/common'],
};

export default config;
