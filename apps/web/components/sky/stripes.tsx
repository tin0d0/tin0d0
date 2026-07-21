// The signature motif: five parallel bands that run in from one edge and
// turn a rounded corner as one bundle.
//
// THE GEOMETRY IS THE WHOLE THING. For the gaps to hold their width
// through the turn, every band's arc must share one centre. Band i's
// corner sits one pitch up-and-right of band i-1's, so its radius has to
// be one pitch SMALLER — the outermost band gets the widest sweep and
// the innermost the tightest. Give them all the same radius and the
// centres scatter, which pinches the gaps mid-corner.
//
// Deriving every radius from innerRadius makes that impossible to get
// wrong, and it surfaces the real constraint: the outermost radius can
// never be tighter than the bundle is thick. If the elbow needs to be
// tighter overall, reduce pitch — not the radius.
//
// It has to be a stroked path with an arc; filled polygons cannot corner
// at constant width.

const BANDS = ['#f37d59', '#dd5341', '#68c7c1', '#764838', '#faca78'] as const;

// Both ends of every path overshoot the viewBox by this much, so a stroke
// cap is never visible at an edge.
const OVERSHOOT = 160;

type Frame = {
    width: number;
    height: number;
    band: number;
    /** Pitch > band leaves the cream of the page showing between the
     *  bands, which is what separates the colours without any outline. */
    pitch: number;
    /** The innermost band's corner, and the knob that tunes the whole
     *  bundle. Hard floor is band / 2 — below that the innermost band's
     *  inner edge folds through itself — but sitting near the floor makes
     *  that band read as a sharp corner next to four soft ones. */
    innerRadius: number;
    cornerX: number;
    cornerY: number;
    /** Which corner of the motif to hold when the box crops it. */
    align: string;
};

/* Same construction, two framings, because `slice` cropping cannot
   bridge them.

   `desktop` sits in a tall box off the right edge and frames the type
   block beside it. `phone` is proportioned for a portrait viewport and
   puts the corners low, so the five verticals run the full height of the
   screen behind the content and the turn happens near the bottom —
   cropping the desktop frame to phone width instead lands entirely above
   its corners, giving five straight bands and no turn at all. */
const FRAMES: Record<'desktop' | 'phone', Frame> = {
    desktop: {
        width: 700,
        height: 820,
        band: 44,
        pitch: 56,
        innerRadius: 50,
        cornerX: 150,
        cornerY: 560,
        align: 'xMaxYMax',
    },
    phone: {
        width: 430,
        height: 900,
        band: 40,
        pitch: 52,
        innerRadius: 46,
        cornerX: 120,
        cornerY: 700,
        align: 'xMidYMax',
    },
};

export const Stripes = ({
    className,
    frame: name = 'desktop',
}: {
    className?: string;
    frame?: 'desktop' | 'phone';
}) => {
    const frame = FRAMES[name];

    return (
        <svg
            aria-hidden
            viewBox={`0 0 ${frame.width} ${frame.height}`}
            // Bleed off the edges rather than letterboxing — the motif
            // must read as a crop of something larger.
            preserveAspectRatio={`${frame.align} slice`}
            className={className}
        >
            {BANDS.map((color, i) => {
                const x = frame.cornerX + i * frame.pitch;
                const y = frame.cornerY - i * frame.pitch;
                const r =
                    frame.innerRadius + (BANDS.length - 1 - i) * frame.pitch;
                return (
                    <path
                        key={color}
                        // In from the right edge, sweep clockwise through
                        // the quarter turn, out the top.
                        d={`M ${frame.width + OVERSHOOT} ${y} L ${x + r} ${y} A ${r} ${r} 0 0 1 ${x} ${y - r} L ${x} ${-OVERSHOOT}`}
                        fill="none"
                        stroke={color}
                        strokeWidth={frame.band}
                    />
                );
            })}
        </svg>
    );
};
