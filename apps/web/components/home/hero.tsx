import { ArrowDown } from 'lucide-react';
import Link from 'next/link';

import { LocalTime } from '@/components/home/local-time';
import { Pill } from '@/components/sky/panel';
import { Reveal } from '@/components/sky/reveal';
import { Stripes } from '@/components/sky/stripes';
import { TextReveal } from '@/components/sky/text-reveal';
import { projects } from '@/content/projects';
import { site } from '@/content/site';
import { ProjectStatus } from '@/content/types';

export const Hero = () => {
    const initialTime = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: site.timeZone,
    }).format(new Date());

    const flying = projects.filter(
        (project) => project.status !== ProjectStatus.ARCHIVED,
    ).length;

    return (
        <section className="relative flex min-h-dvh flex-col justify-center overflow-x-clip pt-28 pb-0 lg:pt-24 lg:pb-16">
            {/* Desktop: the motif bleeds off the right and top, framing
                the type block rather than sitting behind it. */}
            <Stripes className="pointer-events-none absolute -top-16 right-0 hidden h-[112%] w-[56%] lg:block" />
            {/* Phone: the bands run the full height of the hero behind the
                content and turn near the bottom. Deliberately a full
                backdrop rather than a separate band — the type is meant
                to sit ON the poster, not next to it. */}
            <Stripes
                frame="phone"
                className="pointer-events-none absolute inset-0 size-full lg:hidden"
            />

            <div className="relative mx-auto w-full max-w-6xl px-6">
                {/* Capped short of the stripes so the type never crosses
                    them — the bands start around 56% of the width. */}
                <div className="max-w-xl">
                    <Reveal>
                        <p className="type-label flex items-center gap-2.5 text-on-surface-variant">
                            <span
                                aria-hidden
                                className="size-2.5 rounded-full bg-primary"
                            />
                            {site.location}
                            {/* The coordinates run into the bands on a
                                phone, where they cross the poster rather
                                than sitting on the cream. */}
                            <span className="hidden sm:inline">
                                · {site.coordinates}
                            </span>
                        </p>
                    </Reveal>

                    <TextReveal
                        as="span"
                        delay={0.1}
                        className="type-display mt-7 block text-[clamp(2.6rem,7.6vw,6rem)] text-on-surface"
                        lines={[
                            'Things',
                            { text: 'I have', className: 'text-primary' },
                            'built',
                        ]}
                    />
                    <h1 className="sr-only">
                        {site.name} — {site.tagline}
                    </h1>

                    <Reveal delay={0.3}>
                        <p className="mt-8 max-w-[15rem] text-[15px] leading-relaxed text-pretty text-on-surface-variant sm:max-w-sm lg:max-w-md">
                            No pitch and no case studies. Just a shelf of the
                            things I have made, what each one is, and where to
                            go and press the buttons yourself.
                        </p>
                    </Reveal>

                    <Reveal delay={0.4}>
                        <div className="mt-9 flex flex-wrap items-center gap-3">
                            <Link href="#things">
                                <Pill filled>
                                    See the {flying} things
                                    <ArrowDown size={13} />
                                </Pill>
                            </Link>
                            <Link href="#me">
                                <Pill>Who made these</Pill>
                            </Link>
                        </div>
                    </Reveal>
                </div>
            </div>

            <div className="relative mx-auto mt-14 flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-6">
                <span className="type-label text-on-surface-variant">
                    Local time{' '}
                    <LocalTime initial={initialTime} timeZone={site.timeZone} />
                </span>
                <span aria-hidden className="h-0.5 flex-1 bg-outline/25" />
                <span className="type-label text-on-surface-variant">
                    Est. 2018
                </span>
            </div>
        </section>
    );
};
