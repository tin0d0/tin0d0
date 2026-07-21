import { OrbitingCircles } from '@tin0d0/ui/components/ui/orbiting-circles';

import { Reveal } from '@/components/sky/reveal';
import { TextReveal } from '@/components/sky/text-reveal';
import { tools } from '@/content/stack';
import { inkOn, spectralAt } from '@/content/types';

// A tool riding an orbit. Printed-card chrome at chip scale, so the
// orbit reads as part of the same set as everything else.
const Chip = ({ name, color }: { name: string; color: string }) => (
    <span
        className="type-label flex items-center gap-2 rounded-full border-2 border-outline px-3 py-1.5 whitespace-nowrap shadow-[2px_2px_0_0_var(--color-outline)]"
        style={{ background: color, color: inkOn(color) }}
    >
        {name}
    </span>
);

export const Instrumentation = () => {
    const inner = tools.filter((tool) => tool.orbit === 0);
    const outer = tools.filter((tool) => tool.orbit === 1);

    return (
        <section
            id="tools"
            aria-labelledby="tools-heading"
            className="relative scroll-mt-24 overflow-x-clip py-24 lg:py-32"
        >
            <div className="mx-auto max-w-6xl px-6">
                <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
                    <div>
                        <Reveal>
                            <p className="type-label flex items-center gap-2.5 text-on-surface-variant">
                                <span
                                    aria-hidden
                                    className="size-2.5 rounded-full bg-coral"
                                />
                                Preferred stack
                            </p>
                        </Reveal>
                        <TextReveal
                            as="span"
                            delay={0.05}
                            className="type-display mt-7 block text-[clamp(1.9rem,4.6vw,3.4rem)] text-on-surface"
                            lines={[
                                'I can use anything.',
                                {
                                    text: 'This is what I pick.',
                                    className: 'text-primary',
                                },
                            ]}
                        />
                        <h2 id="tools-heading" className="sr-only">
                            Preferred stack
                        </h2>

                        <Reveal delay={0.12}>
                            <p className="mt-7 max-w-md text-[15px] leading-relaxed text-pretty text-on-surface-variant">
                                Being able to work in something and wanting to
                                are different questions. These are the answers
                                to the second one.
                            </p>
                        </Reveal>

                        <dl className="mt-10 overflow-hidden rounded-2xl border-2 border-outline shadow-[2px_2px_0_0_var(--color-outline)]">
                            {tools.map((tool, i) => (
                                <div
                                    key={tool.name}
                                    className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b-2 border-outline/15 bg-surface-container-lowest px-4 py-3 last:border-b-0"
                                >
                                    <dt className="flex items-center gap-2.5">
                                        <span
                                            aria-hidden
                                            className="size-2.5 rounded-full border border-outline"
                                            style={{
                                                background: spectralAt(i + 2),
                                            }}
                                        />
                                        <span className="type-display-wide text-[12px] text-on-surface">
                                            {tool.name}
                                        </span>
                                    </dt>
                                    <dd className="text-[14px] text-on-surface-variant">
                                        {tool.note}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>

                    {/* Decorative: the list above is the accessible copy,
                        so the orbit carries no information of its own. */}
                    <div
                        aria-hidden
                        className="relative hidden h-[520px] items-center justify-center lg:flex"
                    >
                        <div className="absolute size-16 rounded-full border-2 border-outline bg-primary shadow-[3px_3px_0_0_var(--color-outline)]" />

                        <OrbitingCircles
                            radius={130}
                            duration={34}
                            iconSize={0}
                        >
                            {inner.map((tool, i) => (
                                <Chip
                                    key={tool.name}
                                    name={tool.name}
                                    color={spectralAt(i + 2)}
                                />
                            ))}
                        </OrbitingCircles>
                        <OrbitingCircles
                            radius={215}
                            duration={54}
                            reverse
                            iconSize={0}
                        >
                            {outer.map((tool, i) => (
                                <Chip
                                    key={tool.name}
                                    name={tool.name}
                                    color={spectralAt(i + 3)}
                                />
                            ))}
                        </OrbitingCircles>
                    </div>
                </div>
            </div>
        </section>
    );
};
