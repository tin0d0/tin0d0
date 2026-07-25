'use client';

import { motion, useReducedMotion } from 'motion/react';

import { Diagram, radialTicks, sampleCubic } from '@/components/draw/diagram';

/* The hero mark: an orbital field seen at a shallow angle, with one long
   trajectory falling into it.

   All of it derives from a single centre and a single tilt step, so the
   ellipses read as one system viewed from one place rather than as a
   stack of unrelated ovals. The tilt easing outward by 4° per ring is
   what sells the perspective — parallel ellipses look like a target, not
   an orbit. */

/* The viewBox has to clear the OUTER TICK COLLAR, not just the rings.

   That collar sits at radius 372 — further out than anything else here —
   so a box sized to the widest ellipse (half-width 302) silently crops
   its top and right. SVG clips to the viewBox, so the ticks simply
   vanished on that side and read as an unfinished drawing.

   Everything is measured from the centre, so the rule is: the box must
   be at least CX + 372 wide and CY + 372 tall, with the same clearance
   below and left. Move the centre or the collar and re-check both. */
const CX = 560;
const CY = 380;
const VIEW_W = 960;
const VIEW_H = 780;
const COLLAR_R = 372;
const EASE = [0.2, 0, 0, 1] as const;

type Ring = {
    rx: number;
    ry: number;
    tilt: number;
    tier: 'scaffold' | 'structure';
    dash?: string;
};

const RINGS: Ring[] = [
    { rx: 330, ry: 128, tilt: -26, tier: 'scaffold', dash: '1 9' },
    { rx: 278, ry: 106, tilt: -22, tier: 'structure', dash: '1 7' },
    { rx: 224, ry: 86, tilt: -18, tier: 'structure' },
    { rx: 168, ry: 64, tilt: -14, tier: 'structure' },
    { rx: 112, ry: 43, tilt: -10, tier: 'scaffold', dash: '7 7' },
];

// The collar around the core, and the sparse marks outside everything —
// the two details that make it read as measured rather than drawn.
const COLLAR = radialTicks(CX, CY, 30, 38, 44);
const OUTER = radialTicks(CX, CY, COLLAR_R - 20, COLLAR_R, 14, 0.22);

// A body falling in from the lower left. Sampled rather than dashed so
// the spacing can accelerate: sparse and small out at the edge, tight and
// solid by the time it reaches the rings.
//
// It starts outside the box on purpose — a trajectory that begins at the
// frame edge looks like it was drawn to fit, not like it came from
// somewhere. That crop is intentional; the collar's was not.
const TRAIL = sampleCubic(
    [-80, CY + 380],
    [180, CY + 340],
    [330, CY + 150],
    [478, CY + 52],
    42,
    0.62,
);
const TRAIL_TAIL = TRAIL.slice(28);

export const Orbit = ({
    className,
    // `slice` lets a caller crop the drawing into a short box instead of
    // letterboxing it — which is how the phone hero shows the core of
    // the orbit at a readable size without eating 450px of screen.
    preserveAspectRatio,
}: {
    className?: string;
    preserveAspectRatio?: string;
}) => {
    const reduced = useReducedMotion();

    // Reduced motion gets the finished drawing, not a frozen half-drawn
    // one — the diagram still has to make sense, it just arrives whole.
    const draw = (delay: number) =>
        reduced
            ? {}
            : {
                  initial: { pathLength: 0, opacity: 0 },
                  animate: { pathLength: 1, opacity: 1 },
                  transition: {
                      pathLength: { duration: 1.6, delay, ease: EASE },
                      opacity: { duration: 0.4, delay },
                  },
              };

    const fade = (delay: number) =>
        reduced
            ? {}
            : {
                  initial: { opacity: 0 },
                  animate: { opacity: 1 },
                  transition: { duration: 0.6, delay, ease: EASE },
              };

    return (
        <Diagram
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className={className}
            preserveAspectRatio={preserveAspectRatio}
        >
            {/* Construction: the horizon the whole system is tilted
                against. Struck first, in every sense. */}
            <line
                className="hair-scaffold"
                x1="40"
                y1={CY + 96}
                x2={VIEW_W - 40}
                y2={CY - 96}
                strokeWidth="0.75"
            />

            {/* The trajectory, drawn before the rings so the rings sit on
                top of it where they cross. */}
            <g className="text-hair">
                {TRAIL.map(([x, y], index) => (
                    <motion.circle
                        key={index}
                        cx={x}
                        cy={y}
                        r={0.7 + (index / TRAIL.length) * 1.1}
                        fill="currentColor"
                        fillOpacity="var(--hair-structure)"
                        {...fade(0.5 + index * 0.012)}
                    />
                ))}
                <motion.polyline
                    className="hair-structure"
                    points={TRAIL_TAIL.map(([x, y]) => `${x},${y}`).join(' ')}
                    strokeWidth="0.9"
                    strokeLinecap="round"
                    {...draw(0.9)}
                />
            </g>

            {/* Outermost ring turns, and nothing else does. One moving
                element is atmosphere; two is a screensaver. */}
            <g
                className="motion-safe:animate-[tin-drift_150s_linear_infinite]"
                style={{
                    transformBox: 'view-box',
                    transformOrigin: `${CX}px ${CY}px`,
                }}
            >
                {OUTER.map((tick) => (
                    <line
                        key={tick.key}
                        className="hair-scaffold"
                        x1={tick.x1}
                        y1={tick.y1}
                        x2={tick.x2}
                        y2={tick.y2}
                        strokeWidth="0.75"
                    />
                ))}
            </g>

            {RINGS.map((ring, index) => (
                <motion.ellipse
                    key={index}
                    className={`hair-${ring.tier}`}
                    cx={CX}
                    cy={CY}
                    rx={ring.rx}
                    ry={ring.ry}
                    strokeWidth="0.75"
                    strokeDasharray={ring.dash}
                    strokeLinecap="round"
                    transform={`rotate(${ring.tilt} ${CX} ${CY})`}
                    {...draw(index * 0.12)}
                />
            ))}

            {/* The core: a small ring inside its measurement collar. */}
            <g>
                {COLLAR.map((tick) => (
                    <motion.line
                        key={tick.key}
                        className="hair-structure"
                        x1={tick.x1}
                        y1={tick.y1}
                        x2={tick.x2}
                        y2={tick.y2}
                        strokeWidth="0.75"
                        {...fade(0.8 + tick.key * 0.006)}
                    />
                ))}
                <motion.circle
                    className="hair-anchor"
                    cx={CX}
                    cy={CY}
                    r="26"
                    strokeWidth="0.9"
                    {...draw(0.7)}
                />
            </g>

            <OrbitDot reduced={Boolean(reduced)} />
        </Diagram>
    );
};

/* The one accent mark in the hero, and the site's only toy.

   Drag it and it springs back to where it belongs. `dragSnapToOrigin`
   does the returning; the spring is deliberately underdamped so it
   overshoots once — a dot that eases back looks like a bug being
   corrected, one that overshoots looks like it is on a tether.

   Not focusable and not announced: it is decoration, and there is
   nothing here a keyboard user is missing. */
const OrbitDot = ({ reduced }: { reduced: boolean }) => {
    if (reduced) {
        return <circle cx={CX + 26} cy={CY} r="4.5" className="fill-blue" />;
    }

    return (
        <motion.circle
            cx={CX + 26}
            cy={CY}
            r="4.5"
            className="fill-blue cursor-grab active:cursor-grabbing"
            drag
            dragSnapToOrigin
            dragMomentum={false}
            dragElastic={0.9}
            whileDrag={{ scale: 1.6 }}
            dragTransition={{
                bounceStiffness: 260,
                bounceDamping: 13,
            }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.5, duration: 0.5, ease: EASE }}
        />
    );
};
