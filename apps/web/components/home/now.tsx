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
                className="group flex items-baseline gap-4 border-t border-hair/12 py-4 last:border-b"
            >
                {/* One left column, holding either a date or a mark.
                    `now` rows have years and `previously` rows have
                    logos, so the two never collide — and giving them the
                    same slot keeps every row on one grid instead of
                    logos pushing the names out of alignment.

                    Fixed width even when empty, so a row with neither
                    still lines up. */}
                <span className="flex h-6 w-16 shrink-0 items-center">
                    {row.logo ? (
                        <Logo file={row.logo} name={row.what} />
                    ) : (
                        <span className="type-label text-dim">{row.when}</span>
                    )}
                </span>

                <span className="shrink-0 text-[15px]">{row.what}</span>

                <span aria-hidden className="leader" />
                <span className="type-label shrink-0 text-dim transition-colors duration-300 group-hover:text-type">
                    {row.role}
                </span>
            </li>
        ))}
    </ul>
);

/* Optical sizing.

   Marks in a uniform box do not look the same size, because
   `mask-size: contain` fits the LONGEST side: NASA's worm is 3.6:1, so
   it fills the width and reads as a thin smear, while Google's
   near-square glyph fills the height and reads as a boulder. Equal
   bounding boxes are not equal marks — the height has to be set per
   mark.

   The two GLYPHS are matched on height, because that is how the eye
   compares two things of roughly the same proportion. Strict ink-area
   matching was tried first and is wrong here: it shrank the helmet
   below the G for a difference nobody perceives, and it put the worm at
   8px, which read as an afterthought.

   The WORDMARK is the only one that gets reduced, because at equal
   height a 3.6:1 mark is three times the ink of a glyph and takes over
   the column. Sixteen against twenty-two is the compromise that lets it
   stay legible without dominating. */
const LOGO_HEIGHT: Record<string, string> = {
    'google.svg': 'h-[22px]',
    'michigan-state.png': 'h-[22px]',
    'nasa.svg': 'h-[16px]',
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
            maskPosition: 'left center',
            WebkitMaskPosition: 'left center',
        }}
    />
);
