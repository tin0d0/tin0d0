import { SpectralClass } from './types';

export type Social = {
    label: string;
    handle: string;
    href: string;
    spectral: SpectralClass;
};

export const socials: readonly Social[] = [
    {
        label: 'GitHub',
        handle: '@tin0d0',
        href: 'https://github.com/tin0d0',
        spectral: SpectralClass.A,
    },
    {
        label: 'X',
        handle: '@tin0d0',
        href: 'https://x.com/tin0d0',
        spectral: SpectralClass.O,
    },
    {
        label: 'TikTok',
        handle: '@tin0d0',
        href: 'https://tiktok.com/@tin0d0',
        spectral: SpectralClass.K,
    },
] as const;
