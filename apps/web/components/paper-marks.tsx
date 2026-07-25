'use client';

import { useEffect, useRef } from 'react';

import { spring, subscribe, wantsPhysics } from '@/lib/pointer';

/* The setting-out marks, given mass.

   The sheet tracks the scroll through a spring rather than rigidly, so
   the construction lines lag a fraction behind the type and overshoot
   slightly when you stop. Parallax with a fixed ratio moves in lockstep
   and reads as a layer; a spring reads as weight.

   It is deliberately slight — around 40px at a hard flick and nothing at
   all at a gentle scroll. Most people will never consciously notice it;
   they will notice that the paper feels like paper.

   Only the transform is written, on an element that is already `fixed`,
   so this never touches layout. */
export const PaperMarks = () => {
    const group = useRef<SVGGElement>(null);

    useEffect(() => {
        if (!wantsPhysics()) return;
        const node = group.current;
        if (!node) return;

        let shown = window.scrollY;
        let velocity = 0;

        return subscribe((dt) => {
            const target = window.scrollY;
            [shown, velocity] = spring(shown, velocity, target, dt, 84, 13);
            // The lag IS the effect: how far the sheet still is from
            // where the text already went. Clamped so a fling to the
            // bottom of the page cannot slide the marks out of frame.
            const lag = Math.max(-44, Math.min(44, shown - target));
            if (Math.abs(lag) < 0.25) {
                node.removeAttribute('transform');
                return;
            }
            node.setAttribute('transform', `translate(0 ${lag.toFixed(1)})`);
        });
    }, []);

    return (
        <g ref={group}>
            {/* The compass arcs — struck from two centres well off the
                canvas, so what shows is a shallow slice of something
                much bigger than the page. */}
            <circle
                className="hair-scaffold"
                cx="1180"
                cy="300"
                r="620"
                strokeWidth="0.75"
            />
            <circle
                className="hair-scaffold"
                cx="120"
                cy="820"
                r="440"
                strokeWidth="0.75"
            />

            {/* Two rules at the sixths — the sheet's fold lines. */}
            <line
                className="hair-scaffold"
                x1="240"
                y1="-40"
                x2="240"
                y2="940"
                strokeWidth="0.75"
            />
            <line
                className="hair-scaffold"
                x1="1200"
                y1="-40"
                x2="1200"
                y2="940"
                strokeWidth="0.75"
            />
        </g>
    );
};
