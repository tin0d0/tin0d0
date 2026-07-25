'use client';

import { motion, useReducedMotion } from 'motion/react';

import { Diagram } from '@/components/draw/diagram';

/* The shelf, as a flow-transformation diagram: a lot of work goes in,
   one person is the aperture, five things come out.

   Every inbound curve is anonymous and every outbound one belongs to a
   project, which is the whole argument the drawing is making — the
   inputs are uncountable and the outputs are not. Hovering a project row
   raises its curve, so the list and the diagram are visibly the same
   object rather than a list next to some decoration. */

const FOCUS_X = 520;
const FOCUS_Y = 260;
const IN_X = 16;
const OUT_X = 1168;
const EASE = [0.2, 0, 0, 1] as const;

const INBOUND_COUNT = 14;

// Inbound fan. Spread across most of the frame and pinched to a point:
// the first control point holds each curve flat at its entry height so
// it leaves the edge horizontally, and the second pulls it into the
// focus. Both are what stop the fan looking like a bundle of straight
// lines rotated about a hinge.
const INBOUND = Array.from({ length: INBOUND_COUNT }, (_, index) => {
    const t = index / (INBOUND_COUNT - 1);
    const y = 34 + t * 452;
    return {
        key: index,
        y,
        d: `M ${IN_X} ${y} C 214 ${y}, 392 ${FOCUS_Y}, ${FOCUS_X} ${FOCUS_Y}`,
    };
});

/* Outbound curves, one per project, spaced around the focus so the
   middle one runs dead level. Each leaves the aperture, settles to its
   own height, then runs flat to the edge — the flat tail is what lets a
   row of text sit against it without the two fighting. */
export const outboundPath = (index: number, count: number): string => {
    const span = 55;
    const y = FOCUS_Y + (index - (count - 1) / 2) * span;
    return `M ${FOCUS_X} ${FOCUS_Y} C 624 ${FOCUS_Y}, 700 ${y}, 830 ${y} L ${OUT_X} ${y}`;
};

export const outboundY = (index: number, count: number): number =>
    FOCUS_Y + (index - (count - 1) / 2) * 55;

export const Convergence = ({
    count,
    active,
    className,
}: {
    /** How many things are on the shelf. The diagram spaces itself, so
     *  adding a project needs no change here. */
    count: number;
    /** Index of the hovered project, or null. */
    active: number | null;
    className?: string;
}) => {
    const reduced = useReducedMotion();

    const draw = (delay: number, duration = 1.4) =>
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
        <Diagram
            viewBox="0 0 1200 520"
            className={className}
            preserveAspectRatio="xMidYMid meet"
        >
            {/* Construction: the arc the aperture was struck from, and
                the rule it sits on. Left in, the way a drawing keeps its
                setting-out lines. */}
            <circle
                className="hair-scaffold"
                cx={FOCUS_X}
                cy={FOCUS_Y}
                r="210"
                strokeWidth="0.75"
            />
            <line
                className="hair-scaffold"
                x1={FOCUS_X}
                y1="6"
                x2={FOCUS_X}
                y2="514"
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
                        cx={IN_X}
                        cy={curve.y}
                        r="2.4"
                        fill="currentColor"
                        fillOpacity="var(--hair-structure)"
                    />
                </g>
            ))}

            {Array.from({ length: count }, (_, index) => {
                const isActive = active === index;
                return (
                    <g key={index}>
                        <motion.path
                            d={outboundPath(index, count)}
                            strokeWidth={isActive ? 1.6 : 0.9}
                            stroke="currentColor"
                            strokeOpacity={
                                isActive
                                    ? 'var(--hair-anchor)'
                                    : 'var(--hair-structure)'
                            }
                            style={{
                                transition:
                                    'stroke-width 260ms cubic-bezier(0.2,0,0,1), stroke-opacity 260ms cubic-bezier(0.2,0,0,1)',
                            }}
                            {...draw(0.45 + index * 0.08, 1.1)}
                        />
                        <circle
                            cx={OUT_X}
                            cy={outboundY(index, count)}
                            r={isActive ? 5 : 3.4}
                            className={
                                isActive ? 'fill-blue' : 'fill-[currentColor]'
                            }
                            fillOpacity={isActive ? 1 : 'var(--hair-anchor)'}
                            style={{
                                transition:
                                    'r 260ms cubic-bezier(0.2,0,0,1), fill 260ms',
                            }}
                        />
                    </g>
                );
            })}

            {/* The aperture. The one hard mark in the drawing — the
                three-tier hierarchy needs somewhere for the eye to
                actually land, and everything else here is a hairline. */}
            <line
                className="hair-anchor"
                x1={FOCUS_X}
                y1={FOCUS_Y - 34}
                x2={FOCUS_X}
                y2={FOCUS_Y + 34}
                strokeWidth="2.4"
            />
            <circle cx={FOCUS_X + 6} cy={FOCUS_Y} r="4" className="fill-blue" />
        </Diagram>
    );
};
