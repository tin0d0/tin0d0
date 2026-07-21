import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

import { CopyEmail } from '@/components/home/copy-email';
import { Pill } from '@/components/sky/panel';
import { Reveal } from '@/components/sky/reveal';
import { Stripes } from '@/components/sky/stripes';
import { TextReveal } from '@/components/sky/text-reveal';
import { site } from '@/content/site';
import { socials } from '@/content/socials';
import { spectralColor } from '@/content/types';

// The end-cap. An address, not an ask — there is no "let's work
// together" here on purpose.
export const Transmission = () => (
    <section
        id="hello"
        aria-labelledby="hello-heading"
        className="relative scroll-mt-24 overflow-x-clip pt-24 lg:pt-32"
    >
        {/* The motif returns at the same weight as the hero's to bookend
            the page — flipped vertically, so where the hero's bands come
            in from the right and climb away off the top, these come in
            and drop away off the bottom.
            It stays on the RIGHT rather than mirroring to the left: the
            headline sits top-left here, and a bundle this wide on that
            side runs straight through the type. */}
        <Stripes className="pointer-events-none absolute right-0 -bottom-16 hidden h-[104%] w-[54%] -scale-y-100 lg:block" />
        {/* Phone: bounded to the footer end of the section, behind the
            watermark and the copyright rule, which is the only stretch
            down here with no copy to compete with. */}
        <Stripes className="pointer-events-none absolute inset-x-0 bottom-0 h-[26rem] -scale-y-100 lg:hidden" />

        <div className="relative mx-auto max-w-6xl px-6">
            <Reveal>
                <p className="type-label flex items-center gap-2.5 text-on-surface-variant">
                    <span
                        aria-hidden
                        className="size-2.5 rounded-full bg-teal"
                    />
                    Say hi
                </p>
            </Reveal>

            <TextReveal
                as="span"
                delay={0.05}
                className="type-display mt-7 block max-w-2xl text-[clamp(2rem,5vw,3.75rem)] text-on-surface"
                lines={[
                    'Found something',
                    { text: 'you liked?', className: 'text-primary' },
                ]}
            />
            <h2 id="hello-heading" className="sr-only">
                Say hi
            </h2>

            <Reveal delay={0.15}>
                <p className="mt-6 max-w-md text-[15px] leading-relaxed text-pretty text-on-surface-variant">
                    Tell me. I like hearing that things get used.
                </p>
            </Reveal>

            <Reveal delay={0.2}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                    <a href={`mailto:${site.email}`}>
                        <Pill filled>
                            {site.email}
                            <ArrowUpRight size={13} />
                        </Pill>
                    </a>
                    <CopyEmail email={site.email} />
                </div>
            </Reveal>

            <Reveal delay={0.25}>
                <ul className="mt-12 grid max-w-3xl gap-3 sm:grid-cols-3">
                    {socials.map((social) => (
                        <li key={social.href}>
                            <a
                                href={social.href}
                                target="_blank"
                                rel="me noreferrer"
                                className="group flex items-center gap-2.5 rounded-2xl border-2 border-outline bg-surface-container-lowest px-4 py-3.5 shadow-[2px_2px_0_0_var(--color-outline)] transition-transform duration-150 hover:-translate-x-px hover:-translate-y-px"
                            >
                                <span
                                    aria-hidden
                                    className="size-2.5 shrink-0 rounded-full border border-outline"
                                    style={{
                                        background: spectralColor(
                                            social.spectral,
                                        ),
                                    }}
                                />
                                <span className="type-display-wide text-[11px] text-on-surface">
                                    {social.label}
                                </span>
                                <span className="type-label ml-auto text-on-surface-variant">
                                    {social.handle}
                                </span>
                            </a>
                        </li>
                    ))}
                </ul>
            </Reveal>
        </div>

        <footer className="relative mt-24 overflow-hidden">
            {/* Watermark. Clipped by the section's overflow-x-clip so it
                can run wider than the content without widening the page. */}
            {/* Sized in vw with no rem cap so it scales with the sheet at
                any width. Tuned to a SIX-character wordmark — the
                em-per-character of the extended cut varies, so this is
                measured against the actual glyph run rather than derived.
                A longer wordmark needs this number brought down. */}
            <p
                aria-hidden
                className="type-display pointer-events-none translate-y-[12%] text-center text-[23vw] leading-none text-outline/10 select-none"
            >
                {site.wordmark}
            </p>
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t-2 border-outline px-6 py-7">
                <span className="type-label text-on-surface-variant">
                    © {new Date().getFullYear()} {site.name}
                </span>
                <span className="type-label hidden text-on-surface-variant sm:inline">
                    {site.location}
                </span>
                <Link
                    href="/colophon"
                    className="type-label text-on-surface-variant underline decoration-outline/40 underline-offset-4 transition-colors hover:text-on-surface"
                >
                    How this site is made
                </Link>
            </div>
        </footer>
    </section>
);
