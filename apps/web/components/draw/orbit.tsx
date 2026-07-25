'use client';

import { motion, useReducedMotion } from 'motion/react';

import {
    circleLength,
    Diagram,
    ellipseLength,
    polylineLength,
    radialTicks,
    sampleCubic,
} from '@/components/draw/diagram';

/* The hero mark: an orbital field seen at a shallow angle, with one long
   trajectory falling into it.

   All of it derives from a single centre and a single tilt step, so the
   ellipses read as one system viewed from one place rather than as a
   stack of unrelated ovals. The tilt easing outward by 4° per ring is
   what sells the perspective — parallel ellipses look like a target, not
   an orbit. */

const CX = 560;
const CY = 320;
const EASE = [0.2, 0, 0, 1] as const;

type Ring = {
    rx: number;
    ry: number;
    tilt: number;
    tier: 'scaffold' | 'structure';
    dash?: string;
};

/* Five rings, and all five have to be VISIBLE.

   They were always five, but the outermost and innermost sat on the
   scaffold tier (0.09) AND carried dot patterns, and faint × dotted is
   invisible. That went unnoticed because the old pathLength animation
   was overwriting `stroke-dasharray` with its own value — which
   destroyed the dot patterns and rendered those two rings solid, so they
   read fine by accident. Fixing the dash restored their real patterns
   and they promptly vanished.

   A dotted ring therefore does not get the scaffold tier: the pattern
   already halves its presence, so the opacity must not halve it again.
   Scaffold is for construction marks that are meant to be almost
   subliminal, not for rings that carry the drawing. */
const RINGS: Ring[] = [
    { rx: 330, ry: 128, tilt: -26, tier: 'structure', dash: '1 9' },
    { rx: 278, ry: 106, tilt: -22, tier: 'structure', dash: '1 7' },
    { rx: 224, ry: 86, tilt: -18, tier: 'structure' },
    { rx: 168, ry: 64, tilt: -14, tier: 'structure' },
    { rx: 112, ry: 43, tilt: -10, tier: 'structure', dash: '7 7' },
];

const CORE_R = 26;
const CORE_LEN = circleLength(CORE_R);

// The collar around the core, and the sparse marks outside everything —
// the two details that make it read as measured rather than drawn.
const COLLAR = radialTicks(CX, CY, 30, 38, 44);
const OUTER = radialTicks(CX, CY, 352, 372, 14, 0.22);

// A body falling in from the lower left. Sampled rather than dashed so
// the spacing can accelerate: sparse and small out at the edge, tight and
// solid by the time it reaches the rings.
const TRAIL = sampleCubic(
    [-80, 700],
    [180, 660],
    [330, 470],
    [478, 372],
    42,
    0.62,
);
const TRAIL_TAIL = TRAIL.slice(28);
const TRAIL_LEN = polylineLength(TRAIL_TAIL);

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

    /* Draw-on by real length rather than by Motion's `pathLength`.

       The caller passes the outline's actual perimeter, and the shape
       carries `strokeDasharray={length}` with the offset animating
       length → 0. At rest that is a single dash as long as the whole
       outline, which is a complete shape by construction. Motion's
       `pathLength` took a different route — setting `pathLength="1"` on
       the element and working in normalised units — which is fine on
       `<path>` and unreliable on `<circle>` and `<ellipse>`, where it
       left every ring stranded part-drawn.

       Reduced motion returns nothing at all, so the shape renders at its
       resting state: dashoffset 0, complete. */
    const draw = (length: number, delay: number, duration = 1.8) =>
        reduced
            ? {}
            : {
                  initial: { strokeDashoffset: length, opacity: 0 },
                  animate: { strokeDashoffset: 0, opacity: 1 },
                  transition: {
                      strokeDashoffset: { duration, delay, ease: EASE },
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
            viewBox="0 0 900 700"
            className={className}
            preserveAspectRatio={preserveAspectRatio}
        >
            {/* Construction: the horizon the whole system is tilted
                against. Struck first, in every sense. */}
            <line
                className="hair-scaffold"
                x1="60"
                y1={CY + 96}
                x2="880"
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
                    className="hair-structure stroke-scaled"
                    points={TRAIL_TAIL.map(([x, y]) => `${x},${y}`).join(' ')}
                    strokeWidth="0.9"
                    strokeLinecap="round"
                    strokeDasharray={TRAIL_LEN}
                    {...draw(TRAIL_LEN, 0.9, 1.2)}
                />
            </g>

            {/* Outermost ring turns, and nothing else does. One moving
                element is atmosphere; two is a screensaver. */}
            <g
                className="motion-safe:animate-[tin-drift_80s_linear_infinite]"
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

            {RINGS.map((ring, index) => {
                // A ring carrying its own dot pattern cannot also be
                // drawn on — the draw-on IS a dash pattern, and one
                // `stroke-dasharray` cannot be both. Dotted rings fade
                // in and keep their dots; solid rings draw. Both settle
                // complete, which is the part that is not negotiable.
                const length = ellipseLength(ring.rx, ring.ry);
                const reveal = ring.dash
                    ? fade(0.15 + index * 0.12)
                    : draw(length, index * 0.12);
                return (
                    <motion.ellipse
                        key={index}
                        className={`hair-${ring.tier} ${ring.dash ? '' : 'stroke-scaled'}`}
                        cx={CX}
                        cy={CY}
                        rx={ring.rx}
                        ry={ring.ry}
                        strokeWidth="0.75"
                        strokeDasharray={ring.dash ?? length}
                        strokeLinecap={ring.dash ? 'round' : undefined}
                        transform={`rotate(${ring.tilt} ${CX} ${CY})`}
                        {...reveal}
                    />
                );
            })}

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
                    className="hair-anchor stroke-scaled"
                    cx={CX}
                    cy={CY}
                    r={CORE_R}
                    strokeWidth="0.9"
                    strokeDasharray={CORE_LEN}
                    {...draw(CORE_LEN, 0.7, 1.1)}
                />
            </g>

            <OrbitDot reduced={Boolean(reduced)} />
        </Diagram>
    );
};

/* The one accent mark in the hero, and now the only thing on the page
   that never stops moving: a body actually in orbit around the core.

   The rotation lives on a wrapping <g> rather than on the dot, so the
   dot itself stays a plain circle at a fixed radius and the transform
   does the orbiting. `transform-box: view-box` is what makes
   `transform-origin` accept viewBox coordinates — without it the origin
   resolves against the element's own tiny bounding box and the dot spins
   on the spot instead of going round.

   This replaced a drag-and-spring-back toy. The two could not coexist:
   dragging inside a continuously rotating frame means the drag offset is
   applied in a frame that is itself turning, so the dot fights the
   pointer. An orbit that is always running beats an easter egg most
   people never found.

   `motion-safe:` carries the reduced-motion contract — the dot simply
   parks at its resting point on the ring. */
const OrbitDot = ({ reduced }: { reduced: boolean }) => (
    <g
        className="motion-safe:animate-[tin-drift_16s_linear_infinite]"
        style={{
            transformBox: 'view-box',
            transformOrigin: `${CX}px ${CY}px`,
        }}
    >
        <motion.circle
            cx={CX + CORE_R}
            cy={CY}
            r="4.5"
            className="fill-blue"
            {...(reduced
                ? {}
                : {
                      initial: { opacity: 0, scale: 0 },
                      animate: { opacity: 1, scale: 1 },
                      transition: { delay: 1.5, duration: 0.5, ease: EASE },
                  })}
        />
    </g>
);
