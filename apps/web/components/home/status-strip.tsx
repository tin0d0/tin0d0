import { spectralAt } from '@/content/types';

// A ticker of facts, not a pitch. Nothing here asks anyone for anything.
const items = [
    'Five things on the shelf',
    'Built in Detroit',
    'TypeScript · React · Cloudflare',
    'No cookies, no analytics',
    'All of it made by one person',
    'Still going',
] as const;

// One row of the ticker, duplicated below. The copy is aria-hidden so
// screen readers hear the list once.
const Row = ({ hidden = false }: { hidden?: boolean }) => (
    <div
        aria-hidden={hidden || undefined}
        className="flex shrink-0 animate-marquee items-center gap-[var(--gap)]"
    >
        {items.map((item, i) => (
            <span
                key={item}
                className="type-display-wide flex items-center gap-[var(--gap)] text-[13px] whitespace-nowrap text-on-surface"
            >
                {item}
                <span
                    aria-hidden
                    className="size-2.5 shrink-0 rounded-full"
                    style={{
                        background: spectralAt(i),
                    }}
                />
            </span>
        ))}
    </div>
);

export const StatusStrip = () => (
    <section
        aria-label="At a glance"
        className="border-y-2 border-outline bg-surface-container/60 py-3.5"
    >
        {/* --gap is consumed by the shared keyframes, which translate by
            calc(-100% - var(--gap)) — translating a flat -100% leaves a
            visible gap-sized jump at the seam. */}
        <div className="flex gap-[var(--gap)] overflow-hidden [--duration:52s] [--gap:2rem]">
            <Row />
            <Row hidden />
        </div>
    </section>
);
