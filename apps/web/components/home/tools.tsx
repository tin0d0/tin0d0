import { Marker } from '@/components/draw/marker';
import { tools } from '@/content/stack';

/* What I reach for. A definition list, because that is what it is — the
   old version put these in two orbiting rings, which looked busy and
   told you nothing the words did not. */
export const Tools = () => (
    <section className="py-16">
        <h2 className="type-label flex items-center gap-2 text-dim">
            <Marker kind="cross" />
            what i reach for
        </h2>

        <dl className="mt-7 sm:columns-2 sm:gap-x-12">
            {tools.map((tool) => (
                <div
                    key={tool.name}
                    className="flex break-inside-avoid items-baseline gap-4 border-t border-hair/12 py-3.5"
                >
                    <dt className="w-24 shrink-0 text-[15px]">{tool.name}</dt>
                    <dd className="type-label flex-1 text-dim">{tool.note}</dd>
                </div>
            ))}
        </dl>
    </section>
);
