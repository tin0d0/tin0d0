import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';
import { inkOn, spectralColor, type SpectralClass } from '@/content/types';

/* Default fill for filled surfaces. Coral, not the primary red: red is
   dark enough that neither ink nor cream clears 4.5:1 on it at label
   sizes, so it stays a type accent and never becomes a button ground.
   A literal because the luminance check that picks the text colour
   cannot resolve `var(--color-primary)`. */
const FILL = '#f37d59';

// The card system. Everything card-like is a printed card: a generous
// radius, a solid ink outline, and a coloured tab across the top that
// carries the label. No shadows and no blur — this is print, and print
// has edges, not depth.

export const Panel = ({
    icon: Icon,
    label,
    tone,
    highlighted = false,
    className,
    panelClassName,
    children,
}: {
    icon?: LucideIcon;
    label?: string;
    /** Fill for the label tab. Pass spectralColor(...) for projects. */
    tone?: string;
    highlighted?: boolean;
    className?: string;
    panelClassName?: string;
    children: ReactNode;
}) => {
    const accent = tone ?? FILL;

    return (
        <div className={cn('group/panel', className)}>
            <div
                className={cn(
                    // transition-[…] rather than transition-all: the panel
                    // often wraps animating children and must not inherit
                    // their timing.
                    'relative flex flex-col overflow-hidden rounded-2xl border-2 border-outline bg-surface-container-lowest transition-[transform,box-shadow] duration-200',
                    // The "lift" is an offset ink block, not a blur — a
                    // screen-printed card casts a hard second impression.
                    highlighted
                        ? '-translate-x-0.5 -translate-y-0.5 shadow-[4px_4px_0_0_var(--color-outline)]'
                        : 'shadow-[2px_2px_0_0_var(--color-outline)]',
                    panelClassName,
                )}
            >
                {label ? (
                    // Text colour is derived from the tab fill rather than
                    // fixed — the palette's red and brown need cream on
                    // them, the other five need ink.
                    <div
                        className="flex items-center gap-2 border-b-2 border-outline px-3.5 py-2"
                        style={{ background: accent, color: inkOn(accent) }}
                    >
                        {Icon ? (
                            <Icon size={13} aria-hidden className="shrink-0" />
                        ) : null}
                        <span className="type-label truncate">{label}</span>
                    </div>
                ) : null}
                <div className="flex flex-col p-4">{children}</div>
            </div>
        </div>
    );
};

export const ReadoutRow = ({
    label,
    tone,
    value,
    unit,
    className,
}: {
    label: string;
    tone?: string;
    value?: ReactNode;
    unit?: string;
    className?: string;
}) => (
    // The dotted leader between label and value is what makes a stack of
    // these read as a printed table rather than a definition list.
    <div
        className={cn(
            'flex h-7 items-center gap-2 text-[11px] whitespace-nowrap',
            className,
        )}
    >
        <span
            aria-hidden
            className="size-2 shrink-0 rounded-full"
            style={{ background: tone ?? 'var(--color-outline)' }}
        />
        <span className="type-label shrink-0 text-on-surface-variant">
            {label}
        </span>
        <span
            aria-hidden
            className="h-px min-w-4 flex-1 bg-[repeating-linear-gradient(to_right,var(--color-outline-variant)_0_2px,transparent_2px_5px)]"
        />
        {value !== undefined ? (
            <span className="shrink-0 font-mono text-[11px] font-bold text-on-surface tabular-nums">
                {value}
                {unit ? (
                    <span className="ml-1 font-normal text-on-surface-variant">
                        {unit}
                    </span>
                ) : null}
            </span>
        ) : null}
    </div>
);

/** A round ink dot. The site's universal "this is that colour" marker. */
export const Dot = ({
    tone,
    className,
}: {
    tone: string;
    className?: string;
}) => (
    <span
        aria-hidden
        className={cn('inline-block size-2.5 shrink-0 rounded-full', className)}
        style={{ background: tone }}
    />
);

export const SpectralDot = ({
    spectral,
    className,
}: {
    spectral: SpectralClass;
    className?: string;
}) => <Dot tone={spectralColor(spectral)} className={className} />;

/** Pill button. The one interactive shape on the site. */
export const Pill = ({
    tone,
    filled = false,
    className,
    children,
}: {
    tone?: string;
    filled?: boolean;
    className?: string;
    children: ReactNode;
}) => {
    const fill = tone ?? FILL;
    return (
        <span
            className={cn(
                'type-label inline-flex items-center gap-2 rounded-full border-2 border-outline px-4 py-2 transition-[transform,box-shadow] duration-150',
                'shadow-[2px_2px_0_0_var(--color-outline)] hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_0_var(--color-outline)]',
                filled
                    ? undefined
                    : 'text-on-surface hover:bg-surface-container',
                className,
            )}
            style={
                filled ? { background: fill, color: inkOn(fill) } : undefined
            }
        >
            {children}
        </span>
    );
};
