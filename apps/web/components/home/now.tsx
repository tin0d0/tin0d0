import { Marker } from '@/components/draw/marker';
import { now } from '@/content/bio';

/* What I am actually doing, right now. Three rows and no prose — the
   projects section does the explaining, and this only has to answer
   "is this person still active?" */
export const Now = () => (
    <section className="py-16">
        <h2 className="type-label flex items-center gap-2 text-dim">
            <Marker kind="dot" />
            now
        </h2>

        <ul className="mt-7">
            {now.map((row) => (
                <li
                    key={row.what}
                    className="flex items-baseline gap-4 border-t border-hair/12 py-4 last:border-b"
                >
                    <span className="type-label w-16 shrink-0 text-dim">
                        {row.since}
                    </span>
                    <span className="flex-1 text-[15px]">{row.what}</span>
                    <span className="type-label text-dim">{row.where}</span>
                </li>
            ))}
        </ul>
    </section>
);
