import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Marker } from '@/components/draw/marker';
import { Shell } from '@/components/shell';
import { WorkTrace } from '@/components/work/work-trace';
import { projectBySlug, projects } from '@/content/projects';
import { site } from '@/content/site';
import { ProjectStatus, statusLabel } from '@/content/types';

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
        title: project.name,
        description: project.summary,
        alternates: { canonical: `/work/${project.slug}` },
        openGraph: {
            type: 'article',
            title: `${project.name} — ${project.tagline}`,
            description: project.summary,
            url: `${site.url}/work/${project.slug}`,
        },
        twitter: {
            card: 'summary_large_image',
            title: `${project.name} — ${project.tagline}`,
            description: project.summary,
        },
    };
};

const WorkPage = async ({ params }: Params) => {
    const { slug } = await params;
    const project = projectBySlug(slug);
    if (!project) notFound();

    // Prev/next wrap, so the end of the shelf leads back to the start
    // rather than into a dead end.
    const index = projects.findIndex((entry) => entry.slug === project.slug);
    const previous = projects[(index - 1 + projects.length) % projects.length];
    const next = projects[(index + 1) % projects.length];

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: project.name,
        headline: project.tagline,
        description: project.summary,
        url: project.url ?? `${site.url}/work/${project.slug}`,
        dateCreated: String(project.year),
        creator: { '@type': 'Person', name: site.name, url: site.url },
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <Shell>
                <article className="pt-32 pb-8 sm:pt-40">
                    <Link
                        href="/#things"
                        className="type-label text-dim transition-colors duration-200 hover:text-type"
                    >
                        ← everything else
                    </Link>

                    <header className="mt-10 max-w-2xl">
                        <div className="type-label flex items-center gap-3 text-dim">
                            <span>{project.year}</span>
                            <span aria-hidden>·</span>
                            <span
                                className={
                                    project.status === ProjectStatus.ARCHIVED
                                        ? undefined
                                        : 'text-type'
                                }
                            >
                                {statusLabel(project.status)}
                            </span>
                            <span aria-hidden>·</span>
                            <span>{project.role}</span>
                        </div>

                        <h1 className="mt-4 text-[clamp(2rem,5.6vw,2.9rem)] leading-[1.08] font-medium tracking-[-0.035em]">
                            {project.name}
                        </h1>

                        <p className="type-quiet mt-3 text-[clamp(1.3rem,3.4vw,1.7rem)] leading-[1.24] text-balance">
                            {project.tagline}
                        </p>

                        <p className="mt-7 max-w-lg text-[15px] leading-relaxed text-pretty text-dim">
                            {project.summary}
                        </p>

                        {project.links.length > 0 && (
                            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
                                {project.links.map((link) => (
                                    <a
                                        key={link.href}
                                        href={link.href}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="link-hair text-[15px]"
                                    >
                                        {link.label} ↗
                                    </a>
                                ))}
                            </div>
                        )}
                    </header>

                    {/* Where this one sits on the shelf. The same diagram
                        as the home page with this project's curve raised,
                        so arriving here from the list is continuous
                        rather than a jump to an unrelated page. */}
                    <WorkTrace
                        curve={project.curve}
                        count={projects.length}
                        className="mt-14"
                    />

                    <div className="mt-14 max-w-lg space-y-12">
                        {project.body.map((section) => (
                            <section
                                key={section.heading}
                                className="group/section"
                            >
                                <h2 className="type-label flex items-center gap-2 text-dim">
                                    <Marker kind="arc" />
                                    {section.heading}
                                </h2>
                                <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-pretty">
                                    {section.paragraphs.map((paragraph) => (
                                        <p key={paragraph}>{paragraph}</p>
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>

                    <section className="group/section mt-14 max-w-lg">
                        <h2 className="type-label flex items-center gap-2 text-dim">
                            <Marker kind="cross" />
                            built with
                        </h2>
                        <p className="type-label mt-4 text-type">
                            {project.stack.join('  ·  ')}
                        </p>
                    </section>

                    {previous && next && (
                        <nav className="mt-20 flex items-center justify-between gap-6 border-t border-hair/12 pt-6">
                            <Link
                                href={`/work/${previous.slug}`}
                                className="group min-w-0"
                            >
                                <span className="type-label block text-dim">
                                    ← previous
                                </span>
                                <span className="mt-1 block truncate text-[15px] transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover:-translate-x-1">
                                    {previous.name}
                                </span>
                            </Link>
                            <Link
                                href={`/work/${next.slug}`}
                                className="group min-w-0 text-right"
                            >
                                <span className="type-label block text-dim">
                                    next →
                                </span>
                                <span className="mt-1 block truncate text-[15px] transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover:translate-x-1">
                                    {next.name}
                                </span>
                            </Link>
                        </nav>
                    )}
                </article>
            </Shell>
        </>
    );
};

export default WorkPage;
