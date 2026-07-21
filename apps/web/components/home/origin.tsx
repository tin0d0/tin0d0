import { Panel, ReadoutRow } from '@/components/sky/panel';
import { Reveal } from '@/components/sky/reveal';
import { TextReveal } from '@/components/sky/text-reveal';
import { bio, epochs, telemetry } from '@/content/bio';
import { spectralAt } from '@/content/types';

// Who made these. Deliberately short and deliberately not a résumé — the
// timeline carries the dates and that is enough.
export const Origin = () => (
    <section
        id="me"
        aria-labelledby="me-heading"
        className="relative scroll-mt-24 overflow-x-clip py-24 lg:py-32"
    >
        <div className="mx-auto max-w-6xl px-6">
            <div className="grid gap-12 lg:grid-cols-[1fr_20rem] lg:gap-16">
                <div>
                    <Reveal>
                        <p
                            id="me-heading"
                            className="type-label flex items-center gap-2.5 text-on-surface-variant"
                        >
                            <span
                                aria-hidden
                                className="size-2.5 rounded-full bg-teal"
                            />
                            Who made these
                        </p>
                    </Reveal>

                    <TextReveal
                        as="span"
                        delay={0.05}
                        className="type-display mt-7 block text-[clamp(1.9rem,4.6vw,3.4rem)] text-on-surface"
                        lines={[
                            ...bio.statement.slice(0, -1),
                            {
                                text: bio.statement[bio.statement.length - 1]!,
                                className: 'text-primary',
                            },
                        ]}
                    />

                    <div className="mt-8 max-w-lg space-y-5">
                        {bio.paragraphs.map((paragraph, i) => (
                            <Reveal key={paragraph} delay={0.15 + i * 0.08}>
                                <p className="text-[15px] leading-relaxed text-pretty text-on-surface-variant">
                                    {paragraph}
                                </p>
                            </Reveal>
                        ))}
                    </div>
                </div>

                <Reveal delay={0.2}>
                    <Panel
                        label="The numbers"
                        tone="#68c7c1"
                        panelClassName="p-3"
                    >
                        {telemetry.map((row, i) => (
                            <ReadoutRow
                                key={row.label}
                                label={row.label}
                                value={row.value}
                                unit={row.unit}
                                tone={spectralAt(i + 2)}
                            />
                        ))}
                    </Panel>
                </Reveal>
            </div>

            {/* The timeline. A ruled strip with a dot per year — the same
                dot language as the star chart below. */}
            <ol className="mt-20 grid gap-8 border-t-2 border-outline pt-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                {epochs.map((epoch, i) => (
                    <li key={epoch.year}>
                        <Reveal delay={0.08 + i * 0.07}>
                            <div className="flex items-center gap-2">
                                <span
                                    aria-hidden
                                    className="size-3 rounded-full border-2 border-outline"
                                    style={{ background: spectralAt(i + 2) }}
                                />
                                <span
                                    aria-hidden
                                    className="h-0.5 flex-1 bg-outline/20"
                                />
                            </div>
                            <p className="type-display mt-4 text-2xl text-on-surface">
                                {epoch.year}
                            </p>
                            <p className="type-display-wide mt-1 text-[12px] text-primary">
                                {epoch.label}
                            </p>
                            <p className="mt-2.5 text-[14px] leading-relaxed text-pretty text-on-surface-variant">
                                {epoch.note}
                            </p>
                        </Reveal>
                    </li>
                ))}
            </ol>
        </div>
    </section>
);
