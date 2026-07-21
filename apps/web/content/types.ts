/* Shared vocabulary for the site's content modules. Integer enums per the
   root CLAUDE.md: `as const` object + dual type extraction + a paired
   static metadata array for display. */

// A star's spectral class doubles as the project's accent colour. Ordered
// hottest → coolest, which is also roughly blue → white → amber, so the
// palette reads as one continuous ramp rather than arbitrary swatches.
export const SpectralClass = {
    O: 0,
    B: 1,
    A: 2,
    F: 3,
    G: 4,
    K: 5,
    M: 6,
} as const;
export type SpectralClass = (typeof SpectralClass)[keyof typeof SpectralClass];

export type SpectralItem = {
    value: SpectralClass;
    label: string;
    color: string;
    temperature: string;
};

// Raw hex by design — the same ink has to read identically on cream, on
// a panel fill, and inside a warm brown interlude. Routing these through
// theme tokens would let a future palette edit silently break the star
// chart's colour separation.
//
// This IS the poster palette: five inks plus two mixes. Nothing outside
// this list is allowed to colour a project.
export const SPECTRAL_ITEMS: readonly SpectralItem[] = [
    {
        value: SpectralClass.O,
        label: 'O',
        color: '#68c7c1',
        temperature: '30kK',
    },
    {
        value: SpectralClass.B,
        label: 'B',
        color: '#4fa8b8',
        temperature: '20kK',
    },
    {
        value: SpectralClass.A,
        label: 'A',
        color: '#faca78',
        temperature: '9kK',
    },
    {
        value: SpectralClass.F,
        label: 'F',
        color: '#f3a25a',
        temperature: '7kK',
    },
    {
        value: SpectralClass.G,
        label: 'G',
        color: '#f37d59',
        temperature: '5.7kK',
    },
    {
        value: SpectralClass.K,
        label: 'K',
        color: '#dd5341',
        temperature: '4.5kK',
    },
    // Not the palette's brown: that is also the warm-interlude ground,
    // and a project disc must never be the same colour as what it sits on.
    {
        value: SpectralClass.M,
        label: 'M',
        color: '#b08968',
        temperature: '3kK',
    },
] as const;

export const spectralColor = (spectral: SpectralClass): string =>
    SPECTRAL_ITEMS[spectral]?.color ?? '#f37d59';

/* Cycle the palette by position, for lists that just want successive
   colours (the tools, the timeline, the ticker). Always use this rather
   than indexing SPECTRAL_ITEMS directly: a bare `SPECTRAL_ITEMS[i + 3]!`
   reads fine until someone appends a ninth item to the list it is
   walking, and then the non-null assertion turns an overflow into a
   runtime crash that the compiler never warned about. */
export const spectralAt = (index: number): string =>
    SPECTRAL_ITEMS[
        ((index % SPECTRAL_ITEMS.length) + SPECTRAL_ITEMS.length) %
            SPECTRAL_ITEMS.length
    ]!.color;

/* Which ink to set ON a given palette colour. Two of the seven (the red
   and the brown) are dark enough that brown-on-them is unreadable, so
   they take cream instead. Computed from relative luminance rather than
   listed by hand, so a future palette edit can't silently produce an
   unreadable button. */
const luminance = (hex: string): number => {
    const value = parseInt(hex.slice(1), 16);
    const channel = (c: number) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return (
        0.2126 * channel((value >> 16) & 255) +
        0.7152 * channel((value >> 8) & 255) +
        0.0722 * channel(value & 255)
    );
};

/* 0.25 rather than a mid-grey threshold: brown ink beats cream on every
   palette colour above it, including the coral, because the ink is much
   darker than the cream is light. Only the brown itself needs cream. */
export const inkOn = (color: string): string =>
    color.startsWith('#') && luminance(color) < 0.25 ? '#f9e9cb' : '#3b2318';

export const spectralLabel = (spectral: SpectralClass): string =>
    SPECTRAL_ITEMS[spectral]?.label ?? '—';

export const ProjectStatus = {
    LIVE: 0,
    BETA: 1,
    BUILDING: 2,
    ARCHIVED: 3,
} as const;
export type ProjectStatus = (typeof ProjectStatus)[keyof typeof ProjectStatus];

export type ProjectStatusItem = {
    value: ProjectStatus;
    label: string;
    // Whether the status dot should pulse. Only live things breathe.
    live: boolean;
};

export const PROJECT_STATUS_ITEMS: readonly ProjectStatusItem[] = [
    { value: ProjectStatus.LIVE, label: 'In flight', live: true },
    { value: ProjectStatus.BETA, label: 'Shakedown', live: true },
    { value: ProjectStatus.BUILDING, label: 'On the pad', live: false },
    { value: ProjectStatus.ARCHIVED, label: 'Retired', live: false },
] as const;

export const statusItem = (status: ProjectStatus): ProjectStatusItem =>
    PROJECT_STATUS_ITEMS[status] ?? PROJECT_STATUS_ITEMS[3]!;
