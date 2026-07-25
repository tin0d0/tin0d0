'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Convergence } from '@/components/draw/convergence';
import { ConvergenceStack } from '@/components/draw/convergence-stack';
import { RollText } from '@/components/roll-text';
import { Marker } from '@/components/draw/marker';
import { projects } from '@/content/projects';
import { ProjectStatus, statusLabel } from '@/content/types';

/* The shelf.

   The diagram and the list are one control: hovering a row raises that
   row's curve, and the curve's terminal dot sits at the same height as
   the row it belongs to. That correspondence is the only thing making
   the drawing informative rather than ornamental, which is why `active`
   lives up here and is passed down rather than being handled inside the
   diagram.

   The list is the real content and works alone — the diagram is hidden
   below `lg`, where there is no width for it and the correspondence
   would be a lie anyway. */
export const Things = () => {
    const [active, setActive] = useState<number | null>(null);

    return (
        <section id="things" className="group/section py-16">
            <h2 className="type-label flex items-center gap-2 text-dim">
                <Marker kind="arc" />
                things i have built
            </h2>

            {/* Two framings of the same event. The landscape one links
                its curves to the rows on hover; the portrait one is for
                phones, where there is no hover to link and no width for
                five curves to separate across. Never both at once. */}
            <div
                aria-hidden
                className="pointer-events-none mt-10 hidden lg:block"
            >
                <Convergence
                    count={projects.length}
                    active={active}
                    className="h-auto w-full"
                />
            </div>

            <div
                aria-hidden
                className="pointer-events-none mx-auto mt-10 max-w-sm lg:hidden"
            >
                <ConvergenceStack
                    count={projects.length}
                    className="h-auto w-full"
                />
            </div>

            <ul className="mt-10 lg:mt-6">
                {projects.map((project, index) => (
                    <li key={project.slug}>
                        <Link
                            href={`/work/${project.slug}`}
                            onPointerEnter={() => setActive(index)}
                            onPointerLeave={() => setActive(null)}
                            onFocus={() => setActive(index)}
                            onBlur={() => setActive(null)}
                            className="group relative flex items-baseline gap-4 border-t border-hair/12 py-5 transition-colors duration-200 last:border-b hover:border-hair/40"
                        >
                            <span aria-hidden className="tick" />

                            <span className="type-label w-16 shrink-0 text-dim">
                                {project.year}
                            </span>

                            <span className="min-w-0 flex-1">
                                {/* Same roll-over as the now/previously
                                    rows. Two different link animations
                                    on one page would read as an
                                    oversight, not as variety. */}
                                <span className="block text-[17px]">
                                    <RollText text={project.name} />
                                </span>
                                <span className="type-quiet mt-1 block text-[15px] text-dim transition-colors duration-300 group-hover:text-type">
                                    {project.tagline}
                                </span>
                            </span>

                            <span className="type-label hidden shrink-0 text-dim sm:block">
                                {project.role}
                            </span>
                            <span
                                className={`type-label w-24 shrink-0 text-right ${
                                    project.status === ProjectStatus.ARCHIVED
                                        ? 'text-dim'
                                        : 'text-type'
                                }`}
                            >
                                {statusLabel(project.status)}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
};
