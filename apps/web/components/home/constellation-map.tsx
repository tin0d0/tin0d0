'use client';

import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';

import { Panel, Pill, ReadoutRow } from '@/components/sky/panel';
import type { Project } from '@/content/projects';
import { spectralColor, statusItem } from '@/content/types';
import { cn } from '@/lib/utils';

/* The star chart. Two cooperating layers over one box:
   - an SVG draws the joining lines, because a hand-ruled chart line
     belongs in vector space;
   - absolutely-positioned HTML carries the discs and labels, because
     SVG text renders soft at this scale and can't be a link.

   Desktop only — constellation-list.tsx carries the same data below lg.
   Both are always in the DOM, so every project is a crawlable anchor
   regardless of viewport. */

type Line = { from: Project; to: Project };

type ViewBox = { x: number; y: number; width: number; height: number };

// The frame is derived from where the discs actually are, not fixed —
// otherwise editing projects.ts leaves dead margin above or below the
// chart. Padding is asymmetric because each disc carries a label under
// it.
const fitViewBox = (projects: Project[]): ViewBox => {
    const xs = projects.map((project) => project.star.x);
    const ys = projects.map((project) => project.star.y);
    const padX = 13;
    const padTop = 11;
    const padBottom = 15;
    const x = Math.min(...xs) - padX;
    const y = Math.min(...ys) - padTop;
    return {
        x,
        y,
        width: Math.max(...xs) + padX - x,
        height: Math.max(...ys) + padBottom - y,
    };
};

const Disc = ({
    project,
    view,
    active,
    onFocus,
}: {
    project: Project;
    view: ViewBox;
    active: boolean;
    onFocus: () => void;
}) => {
    const color = spectralColor(project.spectral);
    // Magnitude drives size, so the chart carries real information: the
    // bigger discs are the things I put the most into.
    const size = 22 + project.magnitude * 8;

    return (
        // Positioned in percentages of the same box the SVG viewBox maps
        // to, so the HTML layer and the vector layer stay locked together
        // at every width.
        <div
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{
                left: `${((project.star.x - view.x) / view.width) * 100}%`,
                top: `${((project.star.y - view.y) / view.height) * 100}%`,
            }}
        >
            <Link
                href={`/work/${project.slug}`}
                onMouseEnter={onFocus}
                onFocus={onFocus}
                className="group/disc flex flex-col items-center gap-2.5 rounded-2xl p-2 outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
                <span
                    aria-hidden
                    className={cn(
                        'rounded-full border-2 border-outline transition-[transform,box-shadow] duration-200',
                        active
                            ? '-translate-x-0.5 -translate-y-0.5 shadow-[4px_4px_0_0_var(--color-outline)]'
                            : 'shadow-[2px_2px_0_0_var(--color-outline)]',
                    )}
                    style={{ width: size, height: size, background: color }}
                />
                <span
                    className={cn(
                        'type-display-wide text-[11px] whitespace-nowrap transition-colors',
                        active ? 'text-on-surface' : 'text-on-surface-variant',
                    )}
                >
                    {project.name}
                </span>
            </Link>
        </div>
    );
};

export const ConstellationMap = ({
    projects,
    lines,
}: {
    projects: Project[];
    lines: [string, string][];
}) => {
    // The biggest thing is the resting state, so the readout is never
    // empty and the section has an obvious focal point on arrival.
    const biggest = projects.reduce((best, project) =>
        project.magnitude > best.magnitude ? project : best,
    );
    const [activeSlug, setActiveSlug] = useState(biggest.slug);
    const active =
        projects.find((project) => project.slug === activeSlug) ?? biggest;
    const accent = spectralColor(active.spectral);
    const status = statusItem(active.status);

    const segments: Line[] = lines.flatMap(([fromSlug, toSlug]) => {
        const from = projects.find((project) => project.slug === fromSlug);
        const to = projects.find((project) => project.slug === toSlug);
        return from && to ? [{ from, to }] : [];
    });

    const view = fitViewBox(projects);

    return (
        <div className="hidden lg:block">
            <div
                className="relative w-full"
                style={{ aspectRatio: `${view.width} / ${view.height}` }}
                onMouseLeave={() => setActiveSlug(biggest.slug)}
            >
                <svg
                    aria-hidden
                    viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
                    // The container's aspect ratio is derived from this
                    // same viewBox, so "none" and "meet" are identical
                    // here — "none" just guarantees the HTML percentage
                    // layer stays locked to it.
                    preserveAspectRatio="none"
                    className="absolute inset-0 size-full overflow-visible"
                >
                    {segments.map(({ from, to }) => {
                        const lit =
                            from.slug === active.slug ||
                            to.slug === active.slug;
                        return (
                            <motion.line
                                key={`${from.slug}-${to.slug}`}
                                x1={from.star.x}
                                y1={from.star.y}
                                x2={to.star.x}
                                y2={to.star.y}
                                stroke={lit ? accent : 'var(--color-outline)'}
                                strokeWidth={lit ? 0.5 : 0.3}
                                strokeLinecap="round"
                                initial={{ pathLength: 0, opacity: 0 }}
                                whileInView={{
                                    pathLength: 1,
                                    opacity: lit ? 1 : 0.35,
                                }}
                                viewport={{ once: true, margin: '-15%' }}
                                transition={{
                                    duration: 1,
                                    ease: [0.2, 0, 0, 1],
                                }}
                            />
                        );
                    })}
                </svg>

                {projects.map((project) => (
                    <Disc
                        key={project.slug}
                        project={project}
                        view={view}
                        active={project.slug === active.slug}
                        onFocus={() => setActiveSlug(project.slug)}
                    />
                ))}
            </div>

            {/* One card that re-targets rather than a card per disc — no
                overflow to solve, and it keeps the chart uncluttered. */}
            <Panel
                label={`${active.name} · ${active.year}`}
                tone={accent}
                highlighted
                className="mx-auto mt-8 max-w-3xl"
                panelClassName="p-0"
            >
                <div className="flex items-start justify-between gap-10 p-5">
                    <div className="min-w-0">
                        <h3 className="type-display text-3xl text-on-surface">
                            {active.name}
                        </h3>
                        <p className="type-display-wide mt-2 text-[12px] text-on-surface-variant">
                            {active.tagline}
                        </p>
                        <p className="mt-4 max-w-lg text-[14px] leading-relaxed text-pretty text-on-surface-variant">
                            {active.summary}
                        </p>
                        <ul className="mt-5 flex flex-wrap gap-2">
                            {active.stack.map((item) => (
                                <li
                                    key={item}
                                    className="type-label rounded-full border border-outline/35 px-2.5 py-1 text-on-surface-variant"
                                >
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="w-52 shrink-0">
                        <ReadoutRow
                            label="Status"
                            tone={accent}
                            value={status.label}
                        />
                        <ReadoutRow
                            label="Made in"
                            tone={accent}
                            value={active.year}
                        />
                        <ReadoutRow
                            label="Role"
                            tone={accent}
                            value={active.role}
                        />
                        <div className="mt-4 flex flex-col gap-2">
                            {/* Retired things have no url, so the button
                                disappears rather than linking nowhere. */}
                            {active.url ? (
                                <a
                                    href={active.url}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <Pill
                                        filled
                                        tone={accent}
                                        className="w-full justify-center"
                                    >
                                        Go there
                                        <ArrowUpRight size={13} />
                                    </Pill>
                                </a>
                            ) : null}
                            <Link href={`/work/${active.slug}`}>
                                <Pill className="w-full justify-center">
                                    More about it
                                </Pill>
                            </Link>
                        </div>
                    </div>
                </div>
            </Panel>
        </div>
    );
};
