import { ConstellationList } from '@/components/home/constellation-list';
import { ConstellationMap } from '@/components/home/constellation-map';
import { Reveal } from '@/components/sky/reveal';
import { TextReveal } from '@/components/sky/text-reveal';
import { constellationLines, projects } from '@/content/projects';

// The centrepiece. `data-warm` tells the conductor to flood the whole
// sheet with brown ink while this section is on screen — the one place
// the page inverts, which is what makes it feel like the main event.
export const Constellation = () => (
    <section
        id="things"
        data-warm
        aria-labelledby="things-heading"
        className="on-brown relative scroll-mt-24 overflow-x-clip py-24 lg:py-32"
    >
        <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
                <Reveal>
                    <p className="type-label flex items-center gap-2.5 text-on-surface-variant">
                        <span
                            aria-hidden
                            className="size-2.5 rounded-full bg-apricot"
                        />
                        The shelf
                    </p>
                </Reveal>
                <TextReveal
                    as="span"
                    delay={0.05}
                    className="type-display mt-7 block text-[clamp(2rem,5vw,3.75rem)] text-on-surface"
                    lines={[
                        'Five things,',
                        { text: 'roughly to scale', className: 'text-primary' },
                    ]}
                />
                <h2 id="things-heading" className="sr-only">
                    Things I have built
                </h2>
                <Reveal delay={0.15}>
                    <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-pretty text-on-surface-variant">
                        Bigger disc means more of me went into it. The lines
                        just mean one thing led to another, which is usually how
                        it goes.
                    </p>
                </Reveal>
            </div>

            <div className="mt-14 lg:mt-16">
                <ConstellationMap
                    projects={[...projects]}
                    lines={[...constellationLines]}
                />
                <ConstellationList projects={[...projects]} />
            </div>
        </div>
    </section>
);
