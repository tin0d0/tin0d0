import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Panel, Pill, ReadoutRow } from '@/components/sky/panel';
import { Reveal } from '@/components/sky/reveal';
import { SkyShell } from '@/components/sky/shell';
import { TextReveal } from '@/components/sky/text-reveal';
import { projectBySlug, projects } from '@/content/projects';
import { site } from '@/content/site';
import { spectralColor, statusItem } from '@/content/types';

type Params = { params: Promise<{ slug: string }> };

export const generateStaticParams = () =>
    projects.map((project) => ({ slug: project.slug }));

export const generateMetadata = async ({
    params,
}: Params): Promise<Metadata> => {
    const { slug } = await params;
    const project = projectBySlug(slug);
    if (!project) return {};

    return {
        title: `${project.name} — ${project.tagline}`,
        description: project.summary,
        alternates: { canonical: `/work/${project.slug}` },
        openGraph: {
            type: 'article',
            url: `${site.url}/work/${project.slug}`,
            title: `${project.name} — ${project.tagline}`,
            description: project.summary,
        },
    };
};

const WorkPage = async ({ params }: Params) => {
    const { slug } = await params;
    const project = projectBySlug(slug);
    if (!project) notFound();

    const accent = spectralColor(project.spectral);
    const status = statusItem(project.status);
    const index = projects.findIndex((item) => item.slug === project.slug);
    const previous = projects[index - 1];
    const next = projects[index + 1];

    const projectLd = {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: project.name,
        description: project.summary,
        // A retired project has no live url; point the record at its page
        // here rather than emitting an empty one.
        url: project.url ?? `${site.url}/work/${project.slug}`,
        dateCreated: String(project.year),
        author: { '@type': 'Person', name: site.name, url: site.url },
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(projectLd) }}
            />
            <SkyShell>
                {/* The project's ink takes over the accent for this page,
                    so each one has its own temperature without any
                    per-page styling.

                    Only `--color-primary`, which our components read for
                    FILLS. `--primary` — what `text-primary` resolves to
                    via @tin0d0/ui — is deliberately left alone: five of the
                    seven accents are light enough that setting them as a
                    text colour puts apricot on cream at 1.2:1. Accents
                    are fills on this palette; text stays the site ink. */}
                <div style={{ ['--color-primary' as string]: accent }}>
                    <section className="mx-auto max-w-3xl px-6">
                        <Reveal>
                            <Link href="/#things">
                                <Pill>
                                    <ArrowLeft size={13} />
                                    Back to the shelf
                                </Pill>
                            </Link>
                        </Reveal>

                        <Reveal delay={0.05}>
                            <p className="type-label mt-10 flex items-center gap-2.5 text-on-surface-variant">
                                <span
                                    aria-hidden
                                    className="size-2.5 rounded-full border border-outline"
                                    style={{ background: accent }}
                                />
                                {status.label} · {project.year}
                            </p>
                        </Reveal>

                        <TextReveal
                            as="span"
                            delay={0.1}
                            className="type-display mt-6 block text-[clamp(2.4rem,7vw,4.75rem)] text-on-surface"
                            lines={[project.name]}
                        />
                        <h1 className="sr-only">
                            {project.name} — {project.tagline}
                        </h1>

                        <Reveal delay={0.2}>
                            <p className="type-display-wide mt-5 max-w-xl text-[14px] text-primary">
                                {project.tagline}
                            </p>
                        </Reveal>

                        <Reveal delay={0.25}>
                            <Panel
                                label="The short version"
                                tone={accent}
                                className="mt-12"
                                panelClassName="p-0"
                            >
                                <div className="p-5">
                                    <p className="text-[15px] leading-relaxed text-pretty text-on-surface-variant">
                                        {project.summary}
                                    </p>
                                    <div className="mt-5 border-t-2 border-outline/15 pt-2">
                                        <ReadoutRow
                                            label="Role"
                                            tone={accent}
                                            value={project.role}
                                        />
                                        <ReadoutRow
                                            label="Made in"
                                            tone={accent}
                                            value={project.year}
                                        />
                                        <ReadoutRow
                                            label="Status"
                                            tone={accent}
                                            value={status.label}
                                        />
                                    </div>
                                    <ul className="mt-5 flex flex-wrap gap-2 border-t-2 border-outline/15 pt-4">
                                        {project.stack.map((item) => (
                                            <li
                                                key={item}
                                                className="type-label rounded-full border border-outline/35 px-2.5 py-1 text-on-surface-variant"
                                            >
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                    {project.links.length > 0 ? (
                                        <div className="mt-5 flex flex-wrap gap-2 border-t-2 border-outline/15 pt-4">
                                            {project.links.map((link, i) => (
                                                <a
                                                    // Label AND href: two
                                                    // links may legitimately
                                                    // point at the same page
                                                    // (visit / download), and
                                                    // href alone collides.
                                                    key={`${link.label}-${link.href}`}
                                                    href={link.href}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    <Pill
                                                        filled={i === 0}
                                                        tone={accent}
                                                    >
                                                        {link.label}
                                                        <ArrowUpRight
                                                            size={13}
                                                        />
                                                    </Pill>
                                                </a>
                                            ))}
                                        </div>
                                    ) : null}
                                </div>
                            </Panel>
                        </Reveal>

                        {project.body.map((section, i) => (
                            <Reveal
                                key={section.heading}
                                delay={0.05 + i * 0.05}
                            >
                                <div className="mt-16">
                                    <h2 className="type-display text-2xl text-on-surface">
                                        {section.heading}
                                    </h2>
                                    {section.paragraphs.map((paragraph) => (
                                        <p
                                            key={paragraph}
                                            className="mt-5 text-[16px] leading-relaxed text-pretty text-on-surface-variant"
                                        >
                                            {paragraph}
                                        </p>
                                    ))}
                                </div>
                            </Reveal>
                        ))}

                        <nav
                            aria-label="Other things"
                            className="mt-20 grid gap-3 sm:grid-cols-2"
                        >
                            {previous ? (
                                <Link
                                    href={`/work/${previous.slug}`}
                                    className="group flex items-center gap-3 rounded-2xl border-2 border-outline bg-surface-container-lowest px-5 py-4 shadow-[2px_2px_0_0_var(--color-outline)] transition-transform duration-150 hover:-translate-x-px hover:-translate-y-px"
                                >
                                    <ArrowLeft
                                        size={15}
                                        className="text-on-surface-variant"
                                    />
                                    <span>
                                        <span className="type-label block text-on-surface-variant">
                                            Previous
                                        </span>
                                        <span className="type-display-wide text-[13px] text-on-surface">
                                            {previous.name}
                                        </span>
                                    </span>
                                </Link>
                            ) : (
                                <span />
                            )}
                            {next ? (
                                <Link
                                    href={`/work/${next.slug}`}
                                    className="group flex items-center justify-end gap-3 rounded-2xl border-2 border-outline bg-surface-container-lowest px-5 py-4 text-right shadow-[2px_2px_0_0_var(--color-outline)] transition-transform duration-150 hover:-translate-x-px hover:-translate-y-px"
                                >
                                    <span>
                                        <span className="type-label block text-on-surface-variant">
                                            Next
                                        </span>
                                        <span className="type-display-wide text-[13px] text-on-surface">
                                            {next.name}
                                        </span>
                                    </span>
                                    <ArrowRight
                                        size={15}
                                        className="text-on-surface-variant"
                                    />
                                </Link>
                            ) : null}
                        </nav>
                    </section>
                </div>
            </SkyShell>
        </>
    );
};

export default WorkPage;
