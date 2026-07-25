/* The ground. One fixed layer behind the whole document that paints the
   stock, its fiber, and the leftover compass work.

   Every section on the site is transparent — nothing else may set a
   background, or the paper stops being continuous and the page turns
   into a stack of cards.

   The construction marks are the important part. A drawing made only of
   its final lines reads as rendered; the faint arcs and rules that were
   used to FIND those lines are what make it read as drawn. They sit on
   the scaffold tier and are meant to be almost subliminal. */
export const Paper = () => (
    <div aria-hidden className="fixed inset-0 -z-10 bg-ground">
        <svg
            className="absolute inset-0 h-full w-full text-hair"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
        >
            {/* The compass arcs — struck from two centres well off the
                canvas, so what shows is a shallow slice of something much
                bigger than the page. */}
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
        </svg>

        {/* Three stocks of grain, coarse to fine. Order matters: mottle
            is the underlying unevenness of the sheet, fibre sits in it,
            tooth is the surface. See globals.css for why this is
            feDiffuseLighting and not plain feTurbulence. */}
        <div className="grain-mottle absolute inset-0" />
        <div className="grain-fiber absolute inset-0" />
        <div className="grain-tooth absolute inset-0" />

        <div className="vignette absolute inset-0" />
    </div>
);
