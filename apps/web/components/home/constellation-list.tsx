import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

import { Panel, Pill, ReadoutRow } from '@/components/sky/panel';
import { Reveal } from '@/components/sky/reveal';
import type { Project } from '@/content/projects';
import { spectralColor, statusItem } from '@/content/types';

// The below-lg form of the chart. Same data, same colour language, no
// absolute positioning — an absolutely-placed chart on a phone is
// unreadable and untappable. Server-rendered, so the project links are
// in the HTML for crawlers on every viewport.
export const ConstellationList = ({ projects }: { projects: Project[] }) => (
    <ul className="grid gap-6 lg:hidden">
        {projects.map((project, i) => {
            const accent = spectralColor(project.spectral);
            const status = statusItem(project.status);

            return (
                <li key={project.slug}>
                    <Reveal delay={i * 0.06}>
                        <Panel
                            label={`${project.name} · ${project.year}`}
                            tone={accent}
                            panelClassName="p-0"
                        >
                            <div className="p-4">
                                <h3 className="type-display text-2xl text-on-surface">
                                    {project.name}
                                </h3>
                                <p className="type-display-wide mt-2 text-[11px] text-on-surface-variant">
                                    {project.tagline}
                                </p>
                                <p className="mt-3 text-[14px] leading-relaxed text-pretty text-on-surface-variant">
                                    {project.summary}
                                </p>

                                <div className="mt-4 border-t-2 border-outline/15 pt-2">
                                    <ReadoutRow
                                        label="Status"
                                        tone={accent}
                                        value={status.label}
                                    />
                                    <ReadoutRow
                                        label="Role"
                                        tone={accent}
                                        value={project.role}
                                    />
                                </div>

                                <div className="mt-4 flex flex-wrap gap-2">
                                    {/* Retired things have no url, so the
                                        button disappears rather than
                                        linking nowhere. */}
                                    {project.url ? (
                                        <a
                                            href={project.url}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <Pill filled tone={accent}>
                                                Go there
                                                <ArrowUpRight size={13} />
                                            </Pill>
                                        </a>
                                    ) : null}
                                    <Link href={`/work/${project.slug}`}>
                                        <Pill>More about it</Pill>
                                    </Link>
                                </div>
                            </div>
                        </Panel>
                    </Reveal>
                </li>
            );
        })}
    </ul>
);
