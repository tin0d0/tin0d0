import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/* The shared frame for every drawing on the site.

   Two rules hold the whole illustration system together:

   1. No mark ever names a colour. Strokes are `currentColor` at one of
      three opacity tiers (scaffold / structure / anchor), so flipping
      the ground class inverts every diagram for free. The only
      exceptions are the accent dots, and they are exceptions on purpose.

   2. Everything in here is decoration. It is `aria-hidden` without
      exception — a screen reader gets the prose, which says the same
      thing in words. If a diagram ever carries information the copy does
      not, the copy is what needs fixing. */
export const Diagram = ({
    viewBox,
    children,
    className,
    preserveAspectRatio = 'xMidYMid meet',
}: {
    viewBox: string;
    children: ReactNode;
    className?: string;
    preserveAspectRatio?: string;
}) => (
    <svg
        aria-hidden
        focusable="false"
        viewBox={viewBox}
        preserveAspectRatio={preserveAspectRatio}
        fill="none"
        // Browsers give the outer <svg> `overflow: hidden` by default,
        // so anything drawn outside the viewBox is silently cropped. The
        // hero orbit's tick collar sits at radius 372 from a centre only
        // 320 from the top edge, so its top and right were being sliced
        // off and the rings read as unfinished.
        //
        // Letting it paint outside is the right fix here rather than
        // enlarging the viewBox: the geometry stays exactly as composed,
        // and a drawing that spills past its box is the intent
        // everywhere on this site. Every diagram is decoration and
        // pointer-events-none, so nothing can be covered that matters —
        // and the copy carries `z-10` where the two overlap.
        className={cn('diagram overflow-visible text-hair', className)}
    >
        {children}
    </svg>
);

/* Samples a cubic bezier at `count` points.

   `bias` warps the parameter so samples bunch toward the end of the
   curve — that is what makes an incoming trajectory read as accelerating
   rather than as an evenly-spaced dotted line. bias 1 is uniform;
   higher values crowd the tail. */
export const sampleCubic = (
    p0: readonly [number, number],
    c0: readonly [number, number],
    c1: readonly [number, number],
    p1: readonly [number, number],
    count: number,
    bias = 1,
): [number, number][] =>
    Array.from({ length: count }, (_, index) => {
        const t = (index / (count - 1)) ** bias;
        const u = 1 - t;
        const a = u * u * u;
        const b = 3 * u * u * t;
        const c = 3 * u * t * t;
        const d = t * t * t;
        return [
            a * p0[0] + b * c0[0] + c * c1[0] + d * p1[0],
            a * p0[1] + b * c0[1] + c * c1[1] + d * p1[1],
        ] as [number, number];
    });

/* Tick marks radiating from a centre — the measurement collar that makes
   a circle read as an instrument rather than as a shape. */
export const radialTicks = (
    cx: number,
    cy: number,
    inner: number,
    outer: number,
    count: number,
    offset = 0,
) =>
    Array.from({ length: count }, (_, index) => {
        const angle = offset + (index / count) * Math.PI * 2;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return {
            key: index,
            x1: cx + cos * inner,
            y1: cy + sin * inner,
            x2: cx + cos * outer,
            y2: cy + sin * outer,
        };
    });
