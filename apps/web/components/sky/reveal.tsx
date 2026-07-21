'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';

// Fade-up on first entry, once. Server-rendered children pass straight
// through, so the copy stays in the SSR HTML for crawlers — motion only
// inlines the initial transform.
export const Reveal = ({
    children,
    delay = 0,
    className,
}: {
    children: ReactNode;
    delay?: number;
    className?: string;
}) => (
    <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10%' }}
        transition={{ delay, duration: 0.5, ease: [0.2, 0, 0, 1] }}
        className={className}
    >
        {children}
    </motion.div>
);
