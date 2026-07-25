'use client';

import { useEffect, useRef } from 'react';

import { observeVisibility, subscribe, wantsPhysics } from '@/lib/pointer';

/* The blue dot, in orbit, and throwable.

   Integrated in polar coordinates rather than as a 2D spring, because
   the thing being modelled is an orbit and polar is the frame an orbit
   is actually simple in: radius wants to sit at R, angular speed wants
   to sit at OMEGA, and both are just damped springs on their own axis.
   The same behaviour in cartesian needs a central force plus a
   velocity-dependent tangential correction and reads as guesswork.

   Throwing it converts the pointer's cartesian velocity into radial and
   tangential components at the release point, so a flick along the orbit
   speeds it up and a flick outward sends it climbing — which is what
   makes it feel like orbital mechanics rather than a snap-back.

   Reduced motion or a coarse pointer gets a static dot parked on the
   ring: no loop, no listeners, nothing to drag. */

const R = 26;
const OMEGA = (Math.PI * 2) / 16; // one lap per 16 seconds

/** Points kept in the flight trail. Short on purpose — a long tail
 *  reads as a comet, and this is a pen drawing. */
const TRAIL_MAX = 26;

export const OrbitDot = ({ cx, cy }: { cx: number; cy: number }) => {
    const dot = useRef<SVGGElement>(null);
    const hit = useRef<SVGCircleElement>(null);
    const trail = useRef<SVGPolylineElement>(null);
    const tether = useRef<SVGLineElement>(null);

    useEffect(() => {
        if (!wantsPhysics()) return;
        const node = dot.current;
        const handle = hit.current;
        const svg = node?.ownerSVGElement;
        if (!node || !handle || !svg) return;

        // Polar state.
        let radius = R;
        let angle = 0;
        let radialV = 0;
        let angularV = OMEGA;

        let dragging = false;
        let pointerId = -1;
        let lastLocal = { x: cx + R, y: cy };
        let lastAt = 0;
        let throwVx = 0;
        let throwVy = 0;

        const probe = svg.createSVGPoint();
        const toLocal = (event: PointerEvent) => {
            const ctm = svg.getScreenCTM();
            if (!ctm) return null;
            probe.x = event.clientX;
            probe.y = event.clientY;
            return probe.matrixTransform(ctm.inverse());
        };

        const onDown = (event: PointerEvent) => {
            const local = toLocal(event);
            if (!local) return;
            dragging = true;
            pointerId = event.pointerId;
            handle.setPointerCapture(event.pointerId);
            lastLocal = { x: local.x, y: local.y };
            lastAt = performance.now();
            throwVx = 0;
            throwVy = 0;
            event.preventDefault();
        };

        const onMove = (event: PointerEvent) => {
            if (!dragging || event.pointerId !== pointerId) return;
            const local = toLocal(event);
            if (!local) return;
            const now = performance.now();
            const dt = Math.max((now - lastAt) / 1000, 1 / 240);
            // Pointer velocity in viewBox units per second, kept for the
            // moment of release.
            throwVx = (local.x - lastLocal.x) / dt;
            throwVy = (local.y - lastLocal.y) / dt;
            lastLocal = { x: local.x, y: local.y };
            lastAt = now;

            const ox = local.x - cx;
            const oy = local.y - cy;
            radius = Math.max(Math.hypot(ox, oy), 1);
            angle = Math.atan2(oy, ox);
        };

        const onUp = (event: PointerEvent) => {
            if (!dragging || event.pointerId !== pointerId) return;
            dragging = false;
            handle.releasePointerCapture(event.pointerId);
            // Decompose the throw into the orbit's own axes at the
            // release point: radial along r-hat, tangential along
            // theta-hat. Clamped so a violent flick cannot fling it into
            // the next county.
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            radialV = Math.max(
                -900,
                Math.min(900, throwVx * cos + throwVy * sin),
            );
            const tangential = -throwVx * sin + throwVy * cos;
            angularV = Math.max(-14, Math.min(14, tangential / radius));
        };

        handle.addEventListener('pointerdown', onDown);
        handle.addEventListener('pointermove', onMove);
        handle.addEventListener('pointerup', onUp);
        handle.addEventListener('pointercancel', onUp);

        const history: number[][] = [];
        const visible = { value: false };
        const stopVisibility = observeVisibility(svg, visible);
        let lastTransform = '';

        const stop = subscribe((dt) => {
            // The other framing of this drawing is always mounted and
            // `display: none` does not stop a rAF loop, so without this
            // the page simulates two orbits forever and shows one.
            if (!visible.value && !dragging) return;
            if (!dragging) {
                // Radius is a damped spring toward R: this is the
                // central force, and it is what re-captures a thrown dot
                // instead of letting it escape.
                const radialA = (R - radius) * 26 - radialV * 5.2;
                radialV += radialA * dt;
                radius += radialV * dt;
                // Angular speed eases back to the cruise rate. Weakly, so
                // a hard spin visibly decays over a few seconds rather
                // than snapping back.
                angularV += (OMEGA - angularV) * 1.1 * dt;
                angle += angularV * dt;
            }
            const x = cx + Math.cos(angle) * radius;
            const y = cy + Math.sin(angle) * radius;
            // Only write when it actually moved. Re-setting an identical
            // attribute still marks the element dirty for style.
            const next = `translate(${x.toFixed(2)} ${y.toFixed(2)})`;
            if (next !== lastTransform) {
                node.setAttribute('transform', next);
                lastTransform = next;
            }

            /* The tether and the home orbit, shown only while you are
               pulling — the radius vector, so you can see how far out of
               its orbit you have hauled it. */
            if (dragging) {
                tether.current?.setAttribute('x1', String(cx));
                tether.current?.setAttribute('y1', String(cy));
                tether.current?.setAttribute('x2', x.toFixed(2));
                tether.current?.setAttribute('y2', y.toFixed(2));
                tether.current?.setAttribute('opacity', '1');
            } else {
                tether.current?.setAttribute('opacity', '0');
            }

            /* The flight trail. Recorded only while the dot is actually
               travelling — the departure from its resting radius is the
               test, so a dot cruising in its normal orbit leaves nothing
               behind and only a thrown one draws. */
            const off = Math.abs(radius - R);
            const speed =
                Math.abs(radialV) + Math.abs(angularV - OMEGA) * radius;
            if (dragging || off > 1.5 || speed > 12) {
                history.push([x, y]);
                if (history.length > TRAIL_MAX) history.shift();
            } else if (history.length > 0) {
                // Retract from the tail so it withdraws into the dot
                // rather than blinking out.
                history.shift();
            }

            if (history.length > 1) {
                trail.current?.setAttribute(
                    'points',
                    history
                        .map(
                            ([px, py]) => `${px!.toFixed(1)},${py!.toFixed(1)}`,
                        )
                        .join(' '),
                );
                trail.current?.setAttribute(
                    'opacity',
                    Math.min(1, history.length / TRAIL_MAX).toFixed(2),
                );
            } else {
                trail.current?.setAttribute('opacity', '0');
            }
        });

        return () => {
            stop();
            stopVisibility();
            handle.removeEventListener('pointerdown', onDown);
            handle.removeEventListener('pointermove', onMove);
            handle.removeEventListener('pointerup', onUp);
            handle.removeEventListener('pointercancel', onUp);
        };
    }, [cx, cy]);

    return (
        <>
            {/* No "where it will land" guide: the core ring IS the home
                orbit and is already on the drawing, so a second circle at
                the same radius drew nothing but a heavier line. */}
            <line
                ref={tether}
                className="hair-scaffold"
                strokeWidth="0.75"
                opacity="0"
            />
            <polyline
                ref={trail}
                className="hair-structure stroke-scaled"
                fill="none"
                strokeWidth="0.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0"
            />

            <g ref={dot} transform={`translate(${cx + R} ${cy})`}>
                {/* A 4.5-unit dot is a hopeless target. The hit area is four
                times the size, invisible, and the only thing on the
                drawing that takes pointer events at all — the wrappers
                above are all pointer-events-none. */}
                <circle
                    ref={hit}
                    r="18"
                    fill="transparent"
                    className="pointer-events-auto cursor-grab touch-none active:cursor-grabbing"
                />
                <circle r="4.5" className="fill-blue" />
            </g>
        </>
    );
};
