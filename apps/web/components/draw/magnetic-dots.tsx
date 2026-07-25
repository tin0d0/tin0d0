'use client';

import { useEffect, useRef } from 'react';

import { pointer, spring, subscribe, wantsPhysics } from '@/lib/pointer';

/* Dots that get out of the way.

   Every dot within `reach` of the cursor is pushed along the vector away
   from it, falling off with distance, and springs home when the cursor
   leaves. Iron filings under a magnet.

   Two things make this cheap enough to leave running:

   The cursor is converted into the SVG's own coordinate space ONCE per
   frame via the inverse screen CTM, rather than converting every dot to
   screen space. Both give the same answer; one is a single matrix
   inverse per frame and the other is a matrix multiply per dot.

   Transforms are written straight to the elements rather than through
   React state. Fifty dots re-rendering at 60fps would be five thousand
   reconciliations a second to move some circles — the DOM is the right
   place to keep this. */
export const MagneticDots = ({
    points,
    r,
    fillOpacity = 'var(--hair-structure)',
    reach = 90,
    strength = 16,
}: {
    points: readonly (readonly [number, number])[];
    /** Radius per dot, or a function of index for a tapering trail. */
    r: number | ((index: number) => number);
    fillOpacity?: string;
    /** How far the field extends, in viewBox units. */
    reach?: number;
    /** Maximum displacement at the centre of the field. */
    strength?: number;
}) => {
    const group = useRef<SVGGElement>(null);

    useEffect(() => {
        if (!wantsPhysics()) return;
        const node = group.current;
        const svg = node?.ownerSVGElement;
        if (!node || !svg) return;

        const circles = [...node.children] as SVGCircleElement[];
        // Displacement and velocity per dot, kept outside React.
        const dx = new Float32Array(circles.length);
        const dy = new Float32Array(circles.length);
        const vx = new Float32Array(circles.length);
        const vy = new Float32Array(circles.length);
        const probe = svg.createSVGPoint();

        return subscribe((dt) => {
            const ctm = svg.getScreenCTM();
            if (!ctm) return;
            probe.x = pointer.x;
            probe.y = pointer.y;
            const local = probe.matrixTransform(ctm.inverse());

            let moving = false;
            for (let i = 0; i < circles.length; i += 1) {
                const point = points[i];
                if (!point) continue;

                let tx = 0;
                let ty = 0;
                if (pointer.inside) {
                    const ox = point[0] - local.x;
                    const oy = point[1] - local.y;
                    const distance = Math.hypot(ox, oy);
                    if (distance < reach && distance > 0.001) {
                        // Linear falloff. An inverse-square law looks
                        // right for gravity and wrong here — it makes
                        // the nearest two dots leap and leaves the rest
                        // asleep, so the field reads as a glitch rather
                        // than as a field.
                        const falloff = (1 - distance / reach) * strength;
                        tx = (ox / distance) * falloff;
                        ty = (oy / distance) * falloff;
                    }
                }

                [dx[i], vx[i]] = spring(dx[i]!, vx[i]!, tx, dt, 150, 18);
                [dy[i], vy[i]] = spring(dy[i]!, vy[i]!, ty, dt, 150, 18);

                if (Math.abs(dx[i]!) > 0.01 || Math.abs(dy[i]!) > 0.01) {
                    moving = true;
                    circles[i]!.setAttribute(
                        'transform',
                        `translate(${dx[i]!.toFixed(2)} ${dy[i]!.toFixed(2)})`,
                    );
                } else if (circles[i]!.hasAttribute('transform')) {
                    // Settled: drop the attribute entirely rather than
                    // writing translate(0 0) forever.
                    circles[i]!.removeAttribute('transform');
                }
            }
            return moving;
        });
    }, [points, reach, strength]);

    return (
        <g ref={group}>
            {points.map(([x, y], index) => (
                <circle
                    key={index}
                    cx={x}
                    cy={y}
                    r={typeof r === 'function' ? r(index) : r}
                    fill="currentColor"
                    fillOpacity={fillOpacity}
                />
            ))}
        </g>
    );
};
