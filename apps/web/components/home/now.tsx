import { Marker } from '@/components/draw/marker';
import { now, previous, type Row } from '@/content/bio';

/* Where I am and where I was. Two short lists and no prose — the
   projects section does the explaining, and this only has to answer
   "is this person real, and are they still active?"

   Each row draws its dotted leader on hover, the way a printed contents
   page joins an entry to its page number. */
export const Now = () => (
    <section className="group/section py-16">
        <h2 className="type-label flex items-center gap-2 text-dim">
            <Marker kind="dot" />
            now
        </h2>
        <RowList rows={now} />

        <h3 className="type-label mt-12 text-dim">previously</h3>
        <RowList rows={previous} />
    </section>
);

const RowList = ({ rows }: { rows: readonly Row[] }) => (
    <ul className="mt-6">
        {rows.map((row) => (
            <li
                key={row.what}
                className="border-t border-hair/12 last:border-b"
            >
                <RowBody row={row} />
            </li>
        ))}
    </ul>
);

/* A row is an anchor when it has somewhere to go and a plain div when it
   does not, rather than an anchor with a dead href. Both render the same
   children, so the two paths cannot drift apart. */
const RowBody = ({ row }: { row: Row }) => {
    const className =
        'group relative flex w-full items-baseline gap-4 py-4 text-left transition-colors duration-200';

    if (!row.href)
        return (
            <div className={className}>
                <RowInner row={row} />
            </div>
        );

    return (
        <a
            href={row.href}
            target="_blank"
            rel="noreferrer"
            className={className}
        >
            <RowInner row={row} linked />
        </a>
    );
};

const RowInner = ({ row, linked = false }: { row: Row; linked?: boolean }) => (
    <>
        {linked && <span aria-hidden className="tick" />}

        {/* One left column, holding either a date or a mark.
                    `now` rows have years and `previously` rows have
                    logos, so the two never collide — and giving them the
                    same slot keeps every row on one grid instead of
                    logos pushing the names out of alignment.

                    Fixed width even when empty, so a row with neither
                    still lines up. */}
        {/* `self-center` is load-bearing on the logo rows.

                    The row is `items-baseline`, which is right for a
                    date: the cell holds text, so its baseline lines up
                    with the name beside it. A cell holding only a mask
                    has no text and therefore no real baseline, so the
                    browser synthesises one from the box's BOTTOM edge
                    and aligns that to the row's baseline — which lifts
                    the logo visibly above centre. Opting those rows out
                    of baseline alignment is the fix; centring the whole
                    row instead would break the date/name baseline. */}
        <span
            className={`flex h-7 w-16 shrink-0 items-center ${
                row.logo ? 'self-center' : ''
            }`}
        >
            {row.logo ? (
                <Logo file={row.logo} name={row.what} />
            ) : (
                <span className="type-label text-dim">{row.when}</span>
            )}
        </span>

        {/* The name shifts and grows an arrow on hover, matching the
            project rows exactly — a linked row should announce itself
            the same way everywhere on the site. Unlinked rows get
            neither, so the affordance stays honest. */}
        <span className="flex shrink-0 items-center gap-1.5 text-[15px]">
            <span
                className={
                    linked
                        ? 'transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover:translate-x-1'
                        : undefined
                }
            >
                {/* A long name gets a short form on phones, where the
                    row would otherwise wrap or crush the role. */}
                {row.shortWhat ? (
                    <>
                        <span className="sm:hidden">{row.shortWhat}</span>
                        <span className="hidden sm:inline">{row.what}</span>
                    </>
                ) : (
                    row.what
                )}
            </span>
            {linked && (
                <span
                    aria-hidden
                    className="-translate-x-2 text-[13px] text-blue opacity-0 transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover:translate-x-0 group-hover:opacity-100"
                >
                    ↗
                </span>
            )}
        </span>

        <span aria-hidden className="leader" />
        <span className="type-label shrink-0 text-dim transition-colors duration-300 group-hover:text-type">
            {row.role}
        </span>
    </>
);

/* Optical sizing.

   Marks in a uniform box do not look the same size, because
   `mask-size: contain` fits the LONGEST side: NASA's worm is 3.6:1, so
   it fills the width and reads as a thin smear, while Google's
   near-square glyph fills the height and reads as a boulder. Equal
   bounding boxes are not equal marks — the height has to be set per
   mark.

   All three are now roughly square, so they are matched on HEIGHT —
   which is how the eye compares marks of similar proportion. Strict
   ink-area matching was tried first and was wrong here: it shrank marks
   for differences nobody perceives.

   NASA is the exception at 24 rather than 22, and it is not an
   inconsistency. The insignia's chevron overhangs the disc top-right
   and bottom-left, so its bounding box is taller than the disc that
   actually reads as the logo. Sizing the BOX to match the others would
   leave the disc visibly smaller than the G beside it.

   (This replaced the worm logotype. At 3.6:1 that mark could not be
   enlarged without overflowing the column — 22px tall would have been
   79px wide against a 64px column — which is why it kept reading as
   too small however it was tuned. A round mark does not have that
   problem.) */
/* Horizontal nudge, in px, applied to the mask position.

   The insignia's chevron sticks out further left than the disc does, so
   aligning its bounding box flush left leaves the DISC — the part that
   actually reads as the logo — sitting indented next to the G and the
   helmet. Two pixels of overhang past the column edge puts the disc back
   on the same line as the others. */
const LOGO_NUDGE: Record<string, string> = {
    'nasa.png': '-2px',
};

const LOGO_HEIGHT: Record<string, string> = {
    // Measured at coverage 0.389 and aspect 1.02 — within a whisker of
    // the G on both counts, so it takes the same height.
    'demotek.png': 'h-[22px]',
    'google.svg': 'h-[22px]',
    // Like NASA's, the helmet's bounding box is taller than the shape
    // that reads as the logo — the crest sweeps up and the plume tail
    // sweeps down, so the body sits in the middle of a lot of air. The
    // G is a dense, near-square glyph and holds its size at 22.
    'michigan-state.png': 'h-[24px]',
    'nasa.png': 'h-[24px]',
};

/* The mark stands in the date column, and the name still sits in the
   name column beside it — a logo alone is a recognition test for the
   reader and nothing at all for a screen reader, so it stays decorative
   and the text carries the meaning.

   Left-aligned so every mark starts on the same edge as the dates
   above them, and vertically centred by the cell. */
const Logo = ({ file, name }: { file: string; name: string }) => (
    <span
        aria-hidden
        title={name}
        className={`logo-mask w-16 shrink-0 text-dim transition-colors duration-300 group-hover:text-type ${
            LOGO_HEIGHT[file] ?? 'h-[22px]'
        }`}
        style={{
            maskImage: `url(/logos/${file})`,
            WebkitMaskImage: `url(/logos/${file})`,
            maskPosition: `${LOGO_NUDGE[file] ?? '0px'} center`,
            WebkitMaskPosition: `${LOGO_NUDGE[file] ?? '0px'} center`,
        }}
    />
);
