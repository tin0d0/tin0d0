'use client';

import { Convergence } from '@/components/draw/convergence';

/* The shelf diagram again, on a project page, with this project's curve
   already raised.

   Reusing the home page's exact drawing rather than inventing a second
   one is the point: the visitor has just clicked a row and the picture
   they were looking at follows them here with their line lit. A
   different diagram would break that thread.

   Hidden below `sm` — at phone width the curves collapse into a smudge
   and carry nothing. */
export const WorkTrace = ({
    curve,
    count,
    className,
}: {
    curve: number;
    count: number;
    className?: string;
}) => (
    <div aria-hidden className={`hidden sm:block ${className ?? ''}`}>
        <Convergence
            count={count}
            active={curve}
            className="h-auto w-full opacity-90"
        />
    </div>
);
