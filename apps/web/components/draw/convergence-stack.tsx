'use client';

import { motion, useReducedMotion } from 'motion/react';

import { Diagram } from '@/components/draw/diagram';

/* The convergence diagram, stood on its end for narrow screens.

   Not a scaled-down copy of the landscape one: at phone width that
   version's five exit curves land within about two pixels of each other
   and the whole drawing reads as a smudge. Rotating the event ninety
   degrees gives the curves the long axis of the screen to separate on,
   which is the axis a phone actually has.

   The idea is unchanged — a lot goes in, one aperture, five things come
   out — so this is the same statement in the same language, not a
   different diagram. What it drops is the row correspondence: there is
   no hover on a phone, so nothing is lost by the curves not lining up
   with the list below. */

const FOCUS_X = 210;
const FOCUS_Y = 200;
const TOP = 8;
const BOTTOM = 452;
const EASE = [0.2, 0, 0, 1] as const;

const INBOUND_COUNT = 12;

const INBOUND = Array.from({ length: INBOUND_COUNT }, (_, index) => {
    const t = index / (INBOUND_COUNT - 1);
    const x = 22 + t * 376;
    // Held vertical at the entry point before the pull inward, so each
    // curve leaves the edge square and only bends once.
    return {
        key: index,
        x,
        d: `M ${x} ${TOP} C ${x} 96, ${FOCUS_X} 140, ${FOCUS_X} ${FOCUS_Y}`,
    };
});

const outX = (index: number, count: number): number =>
    FOCUS_X + (index - (count - 1) / 2) * 70;

export const ConvergenceStack = ({
    count,
    active = null,
    className,
}: {
    count: number;
    active?: number | null;
    className?: string;
}) => {
    const reduced = useReducedMotion();

    const draw = (delay: number, duration = 1.3) =>
        reduced
            ? {}
            : {
                  initial: { pathLength: 0, opacity: 0 },
                  whileInView: { pathLength: 1, opacity: 1 },
                  // `amount` rather than `margin`. A margin-based trigger
                  // fires as soon as the element's top edge crosses into
                  // the viewport — which on a phone, where this drawing
                  // is nearly half the screen tall, means it starts while
                  // still almost entirely below the fold and has finished
                  // by the time you have scrolled to it. Requiring 40% of
                  // it to be on screen means the reveal happens where it
                  // can actually be watched.
                  viewport: { once: true, amount: 0.4 },
                  transition: {
                      pathLength: { duration, delay, ease: EASE },
                      opacity: { duration: 0.35, delay },
                  },
              };

    return (
        <Diagram viewBox="0 0 420 460" className={className}>
            {/* The arc the aperture was struck from, left in. */}
            <circle
                className="hair-scaffold"
                cx={FOCUS_X}
                cy={FOCUS_Y}
                r="150"
                strokeWidth="0.75"
            />
            <line
                className="hair-scaffold"
                x1="6"
                y1={FOCUS_Y}
                x2="414"
                y2={FOCUS_Y}
                strokeWidth="0.75"
            />

            {INBOUND.map((curve, index) => (
                <g key={curve.key}>
                    <motion.path
                        className="hair-structure"
                        d={curve.d}
                        strokeWidth="0.75"
                        {...draw(index * 0.03)}
                    />
                    <circle
                        cx={curve.x}
                        cy={TOP}
                        r="2.4"
                        fill="currentColor"
                        fillOpacity="var(--hair-structure)"
                    />
                </g>
            ))}

            {Array.from({ length: count }, (_, index) => {
                const x = outX(index, count);
                const isActive = active === index;
                return (
                    <g key={index}>
                        <motion.path
                            d={`M ${FOCUS_X} ${FOCUS_Y} C ${FOCUS_X} 268, ${x} 316, ${x} 372 L ${x} ${BOTTOM}`}
                            stroke="currentColor"
                            strokeWidth={isActive ? 1.6 : 0.9}
                            strokeOpacity={
                                isActive
                                    ? 'var(--hair-anchor)'
                                    : 'var(--hair-structure)'
                            }
                            {...draw(0.4 + index * 0.08, 1)}
                        />
                        <circle
                            cx={x}
                            cy={BOTTOM}
                            r={isActive ? 5 : 3.4}
                            className={isActive ? 'fill-blue' : undefined}
                            fill={isActive ? undefined : 'currentColor'}
                            fillOpacity={isActive ? 1 : 'var(--hair-anchor)'}
                        />
                    </g>
                );
            })}

            {/* The aperture. Horizontal here, because the flow is
                vertical — the gate always crosses the stream. */}
            <line
                className="hair-anchor"
                x1={FOCUS_X - 34}
                y1={FOCUS_Y}
                x2={FOCUS_X + 34}
                y2={FOCUS_Y}
                strokeWidth="2.4"
            />
            <circle cx={FOCUS_X} cy={FOCUS_Y + 6} r="4" className="fill-blue" />
        </Diagram>
    );
};
