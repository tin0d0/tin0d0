export type Social = {
    label: string;
    handle: string;
    href: string;
};

export const socials: readonly Social[] = [
    { label: 'github', handle: '@tin0d0', href: 'https://github.com/tin0d0' },
    { label: 'x', handle: '@tin0d0', href: 'https://x.com/tin0d0' },
    {
        label: 'tiktok',
        handle: '@tin0d0',
        href: 'https://tiktok.com/@tin0d0',
    },
] as const;
