'use client';

import { useScroll, type MotionValue } from 'motion/react';
import { useRef, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

// Pin a stage and hand its scroll progress to a render prop. The track
// needs a fixed height (`lg:h-[400vh]`) — that height IS the scrub
// duration. offset start/start → end/end makes progress span exactly the
// pinned range.
//
// No ancestor may use overflow-hidden: it silently kills position: sticky.
// Clip on the x axis only (globals.css does this for html/body).
export const StickyScrub = ({
    trackClassName,
    stageClassName,
    children,
}: {
    trackClassName: string;
    stageClassName?: string;
    children: (progress: MotionValue<number>) => ReactNode;
}) => {
    const track = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: track,
        offset: ['start start', 'end end'],
    });

    return (
        <div ref={track} className={cn('relative', trackClassName)}>
            <div
                className={cn(
                    'lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:justify-center',
                    stageClassName,
                )}
            >
                {children(scrollYProgress)}
            </div>
        </div>
    );
};
