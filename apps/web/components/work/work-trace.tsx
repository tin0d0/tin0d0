'use client';

import { Convergence } from '@/components/draw/convergence';
import { ConvergenceStack } from '@/components/draw/convergence-stack';

/* The shelf diagram again, on a project page, with this project's curve
   already raised.

   Reusing the home page's exact drawing rather than inventing a second
   one is the point: the visitor has just clicked a row and the picture
   they were looking at follows them here with their line lit. A
   different diagram would break that thread.

   Both framings, same as the home page — the portrait one so a phone
   gets the drawing too rather than a page of unbroken text. */
export const WorkTrace = ({
    curve,
    count,
    className,
}: {
    curve: number;
    count: number;
    className?: string;
}) => (
    <div aria-hidden className={className}>
        <Convergence
            count={count}
            active={curve}
            className="hidden h-auto w-full opacity-90 lg:block"
        />
        <ConvergenceStack
            count={count}
            active={curve}
            className="mx-auto h-auto w-full max-w-sm opacity-90 lg:hidden"
        />
    </div>
);
