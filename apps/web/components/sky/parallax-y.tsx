'use client';

import {
    motion,
    useReducedMotion,
    useScroll,
    useTransform,
} from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

// Counter-drift as the element crosses the viewport. Off below lg —
// parallax on a small screen reads as jank, not depth — and off under
// reduced motion. The hooks always run so hook order stays stable; only
// the applied style is gated.
export const ParallaxY = ({
    children,
    amount = 40,
    className,
}: {
    children: React.ReactNode;
    amount?: number;
    className?: string;
}) => {
    const ref = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();
    const [wide, setWide] = useState(false);

    useEffect(() => {
        const query = window.matchMedia('(min-width: 1024px)');
        const update = () => setWide(query.matches);
        update();
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);

    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start end', 'end start'],
    });
    const y = useTransform(scrollYProgress, [0, 1], [amount, -amount]);

    return (
        <motion.div
            ref={ref}
            style={wide && !reduce ? { y } : undefined}
            className={cn('relative', className)}
        >
            {children}
        </motion.div>
    );
};
