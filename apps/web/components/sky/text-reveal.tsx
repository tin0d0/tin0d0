'use client';

import { motion } from 'motion/react';

import { cn } from '@/lib/utils';

type Line = string | { text: string; className?: string };

// Per-line masked reveal. Lines are explicit rather than split on the
// client, so the real text ships in the SSR HTML — and every prop stays
// serializable, which is what lets server components render this.
export const TextReveal = ({
    lines,
    as: Tag = 'span',
    delay = 0,
    className,
}: {
    lines: Line[];
    as?: 'span' | 'p';
    delay?: number;
    className?: string;
}) => (
    <Tag className={className}>
        {lines.map((line, i) => {
            const text = typeof line === 'string' ? line : line.text;
            const lineClass =
                typeof line === 'string' ? undefined : line.className;

            return (
                // The clipper is also the variant driver: whileInView never
                // fires on an element that its own ancestor has clipped out
                // of view, so the observed node has to be the mask itself.
                // The negative-margin/padding pair gives serif descenders
                // room the overflow-hidden would otherwise cut.
                <motion.span
                    key={text}
                    className="-mb-[0.15em] block overflow-hidden pb-[0.15em]"
                    initial="masked"
                    whileInView="shown"
                    viewport={{ once: true, margin: '-10%' }}
                >
                    <motion.span
                        className="block will-change-transform"
                        // 110%, not 100% — descenders hang below the box.
                        variants={{ masked: { y: '110%' }, shown: { y: 0 } }}
                        transition={{
                            delay: delay + i * 0.08,
                            duration: 0.7,
                            ease: [0.2, 0, 0, 1],
                        }}
                    >
                        <span className={cn(lineClass)}>{text}</span>
                    </motion.span>
                </motion.span>
            );
        })}
    </Tag>
);
