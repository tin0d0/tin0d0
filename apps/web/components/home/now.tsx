import { Marker } from '@/components/draw/marker';
import { education, now, previous, type Row } from '@/content/bio';

/* Where I am, where I was, and what I studied. Three short lists and no
   prose — the projects section does the explaining, and this only has to
   answer "is this person real, and are they still active?"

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

        <h3 className="type-label mt-12 text-dim">studied</h3>
        <RowList rows={education} />
    </section>
);

const RowList = ({ rows }: { rows: readonly Row[] }) => (
    <ul className="mt-6">
        {rows.map((row) => (
            <li
                key={row.what}
                className="group flex items-baseline gap-4 border-t border-hair/12 py-4 last:border-b"
            >
                {/* The date column keeps its width even when empty, so a
                    row with no year still lines up with the ones that
                    have one. */}
                <span className="type-label w-16 shrink-0 text-dim">
                    {row.when}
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
