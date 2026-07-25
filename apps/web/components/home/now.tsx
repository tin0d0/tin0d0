import { Marker } from '@/components/draw/marker';
import { now } from '@/content/bio';

/* What I am actually doing, right now. Three rows and no prose — the
   projects section does the explaining, and this only has to answer
   "is this person still active?"

   Each row draws its dotted leader on hover, the way a printed contents
   page joins an entry to its page number. */
export const Now = () => (
    <section className="group/section py-16">
        <h2 className="type-label flex items-center gap-2 text-dim">
            <Marker kind="dot" />
            now
        </h2>

        <ul className="mt-7">
            {now.map((row) => (
                <li
                    key={row.what}
                    className="group flex items-baseline gap-4 border-t border-hair/12 py-4 last:border-b"
                >
                    <span className="type-label w-16 shrink-0 text-dim">
                        {row.since}
                    </span>
                    <span className="shrink-0 text-[15px]">{row.what}</span>
                    <span aria-hidden className="leader" />
                    <span className="type-label shrink-0 text-dim transition-colors duration-300 group-hover:text-type">
                        {row.where}
                    </span>
                </li>
            ))}
        </ul>
    </section>
);
