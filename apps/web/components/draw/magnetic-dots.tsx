'use client';

import { useEffect, useRef } from 'react';

import {
    observeVisibility,
    onLayoutChange,
    pointer,
    subscribe,
    wantsPhysics,
} from '@/lib/pointer';

/* Dots that get out of the way.

   Every dot within `reach` of the cursor is pushed along the vector away
   from it, falling off with distance, and springs home when the cursor
   leaves. Iron filings under a magnet.

   Four things keep this from costing anything when nothing is happening,
   and all four matter — an earlier version had none of them and ran two
   full simulations forever, one of them on a `display: none` copy:

   - VISIBILITY. Skipped entirely when the drawing is hidden or scrolled
     away. `display: none` does not stop a rAF loop; an
     IntersectionObserver is what actually knows.
   - CACHED GEOMETRY. `getScreenCTM()` forces a synchronous layout, so
     the inverse is computed once and refreshed only on scroll or resize
     rather than sixty times a second.
   - EARLY OUT. When every dot is home and the cursor is nowhere near,
     the tick returns before touching the DOM at all.
   - NO ALLOCATION. The spring is inlined over flat typed arrays; a
     helper returning `[value, velocity]` would allocate eighty-four
     arrays per frame per instance, which is pure garbage-collector food.

   Transforms are written straight to the elements rather than through
   React state — fifty dots re-rendering at 60fps would be five thousand
   reconciliations a second to move some circles. */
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
        const dx = new Float32Array(circles.length);
        const dy = new Float32Array(circles.length);
        const vx = new Float32Array(circles.length);
        const vy = new Float32Array(circles.length);
        const probe = svg.createSVGPoint();

        const visible = { value: false };
        const stopVisibility = observeVisibility(svg, visible);

        let inverse: DOMMatrix | null = null;
        let geometryStale = true;
        const stopLayout = onLayoutChange(() => {
            geometryStale = true;
        });

        // Tracks whether anything is still moving, so a settled field
        // with the cursor elsewhere costs one comparison per frame.
        let active = false;

        const stopTick = subscribe((dt) => {
            if (!visible.value) return;
            if (!active && !pointer.inside) return;

            if (geometryStale) {
                const matrix = svg.getScreenCTM();
                inverse = matrix ? matrix.inverse() : null;
                geometryStale = false;
            }
            if (!inverse) return;

            probe.x = pointer.x;
            probe.y = pointer.y;
            const local = probe.matrixTransform(inverse);

            active = false;
            for (let i = 0; i < circles.length; i += 1) {
                const point = points[i];
                const circle = circles[i];
                if (!point || !circle) continue;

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

                // Read into locals once: TypeScript cannot prove a typed
                // array index is defined, and the repeated non-null
                // assertions were noisier than the arithmetic.
                const px = dx[i] ?? 0;
                const py = dy[i] ?? 0;
                const sx =
                    (vx[i] ?? 0) + ((tx - px) * 150 - (vx[i] ?? 0) * 18) * dt;
                const sy =
                    (vy[i] ?? 0) + ((ty - py) * 150 - (vy[i] ?? 0) * 18) * dt;
                const nx = px + sx * dt;
                const ny = py + sy * dt;
                vx[i] = sx;
                vy[i] = sy;
                dx[i] = nx;
                dy[i] = ny;

                if (Math.abs(nx) > 0.02 || Math.abs(ny) > 0.02) {
                    active = true;
                    circle.setAttribute(
                        'transform',
                        `translate(${nx.toFixed(2)} ${ny.toFixed(2)})`,
                    );
                } else if (circle.hasAttribute('transform')) {
                    // Settled: drop the attribute rather than writing
                    // translate(0 0) forever.
                    circle.removeAttribute('transform');
                    dx[i] = 0;
                    dy[i] = 0;
                    vx[i] = 0;
                    vy[i] = 0;
                }
            }
        });

        return () => {
            stopTick();
            stopVisibility();
            stopLayout();
        };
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
