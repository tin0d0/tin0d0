import { Marker } from '@/components/draw/marker';
import { tools } from '@/content/stack';

/* What I reach for. A definition list, because that is what it is — the
   old version put these in two orbiting rings, which looked busy and
   told you nothing the words did not.

   No leader here: the notes are sentences, so a dotted rule would never
   reach them. A tick in the margin does the same job in the space
   available. */
export const Tools = () => (
    <section className="group/section py-16">
        <h2 className="type-label flex items-center gap-2 text-dim">
            <Marker kind="cross" />
            what i reach for
        </h2>

        <dl className="mt-7 sm:columns-2 sm:gap-x-12">
            {tools.map((tool) => (
                <div
                    key={tool.name}
                    className="group relative flex break-inside-avoid items-baseline gap-4 border-t border-hair/12 py-3.5"
                >
                    <span aria-hidden className="tick" />
                    <dt className="w-24 shrink-0 text-[15px] transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover:translate-x-0.5">
                        {tool.name}
                    </dt>
                    <dd className="type-label flex-1 text-dim transition-colors duration-300 group-hover:text-type">
                        {tool.note}
                    </dd>
                </div>
            ))}
        </dl>
    </section>
);
