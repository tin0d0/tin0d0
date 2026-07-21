import type { Metadata } from 'next';

import { Panel, ReadoutRow } from '@/components/sky/panel';
import { Reveal } from '@/components/sky/reveal';
import { SkyShell } from '@/components/sky/shell';
import { TextReveal } from '@/components/sky/text-reveal';
import { spectralAt } from '@/content/types';

export const metadata: Metadata = {
    title: 'How this site is made',
    description: 'The fonts, the colours, the one shader.',
    alternates: { canonical: '/colophon' },
};

const notes = [
    {
        heading: 'The paper',
        paragraphs: [
            'One fixed canvas behind the whole document: cream, two enormous soft discs of ink bleeding through it, a fibrous grain and a handful of scratches. Sections are transparent and just declare whether they want the warm interlude.',
            'That interlude is the only inversion on the site. A scroll-linked ramp, measured from the real DOM, floods the whole sheet brown while the shelf is on screen — and the star specks that were invisible on cream suddenly become a sky.',
        ],
    },
    {
        heading: 'The stripes',
        paragraphs: [
            'Five bands that run in from one edge and turn a hard corner. Each band’s corner is offset by exactly one pitch from its neighbour’s, which is what keeps the bundle parallel through the turn. It has to be a stroked path with a mitre join — filled polygons will not corner cleanly.',
        ],
    },
    {
        heading: 'The type',
        paragraphs: [
            'Archivo, which is variable on width as well as weight — the extended cut at heavy weights is what makes the headlines read as 1970s print rather than as a UI font. JetBrains Mono appears only at small sizes, for labels and numbers, so data looks like data.',
        ],
    },
    {
        heading: 'Everything else',
        paragraphs: [
            'Next.js on the app router, Tailwind v4, Motion for the reveals and parallax, Lenis for scroll smoothing. The projects are typed data rather than markup, so the shelf is edited by changing an array. It lives in a pnpm monorepo alongside the API and the apps themselves.',
        ],
    },
] as const;

const ColophonPage = () => (
    <SkyShell contact={false}>
        <section className="mx-auto max-w-3xl px-6 pb-24">
            <Reveal>
                <p className="type-label flex items-center gap-2.5 text-on-surface-variant">
                    <span
                        aria-hidden
                        className="size-2.5 rounded-full bg-teal"
                    />
                    Colophon
                </p>
            </Reveal>
            <TextReveal
                as="span"
                delay={0.05}
                className="type-display mt-7 block text-[clamp(2.2rem,6vw,4.25rem)] text-on-surface"
                lines={[
                    'How this site',
                    { text: 'is made', className: 'text-primary' },
                ]}
            />
            <h1 className="sr-only">How this site is made</h1>

            <Reveal delay={0.15}>
                <Panel label="Ingredients" tone="#faca78" className="mt-12">
                    <ReadoutRow
                        label="Framework"
                        tone={spectralAt(0)}
                        value="Next.js"
                    />
                    <ReadoutRow
                        label="Styling"
                        tone={spectralAt(2)}
                        value="Tailwind v4"
                    />
                    <ReadoutRow
                        label="Motion"
                        tone={spectralAt(4)}
                        value="Motion + Lenis"
                    />
                    <ReadoutRow
                        label="Graphics"
                        tone={spectralAt(5)}
                        value="SVG, no WebGL"
                    />
                </Panel>
            </Reveal>

            {notes.map((note, i) => (
                <Reveal key={note.heading} delay={0.05 + i * 0.05}>
                    <div className="mt-14">
                        <h2 className="type-display text-2xl text-on-surface">
                            {note.heading}
                        </h2>
                        {note.paragraphs.map((paragraph) => (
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
        </section>
    </SkyShell>
);

export default ColophonPage;
