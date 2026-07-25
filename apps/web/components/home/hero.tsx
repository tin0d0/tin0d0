import { Orbit } from '@/components/draw/orbit';
import { bio } from '@/content/bio';
import { site } from '@/content/site';

/* The whole argument of the site, in about twelve words, with a drawing
   falling off the right edge behind it.

   The orbit is deliberately allowed to bleed past the content column and
   off the viewport. A diagram that fits neatly inside the text column
   reads as an illustration slotted into a layout; one that runs off the
   edge reads as a page torn out of something bigger.

   The section's bottom padding is small below `lg` and large from `lg`
   up, and that asymmetry is deliberate. At lg+ the orbit is absolutely
   positioned, so it adds no height and the section needs its own room to
   breathe. Below lg the orbit is an in-flow block, so the same padding
   stacked underneath it and left ~176px of dead space before the next
   section. */
export const Hero = () => (
    <section className="relative pt-32 pb-4 sm:pt-40 sm:pb-6 lg:pb-36">
        {/* Sits behind the type, ignores the container's width, and is
            hidden on small screens where there is no room to the side —
            on a phone the drawing would end up underneath the words
            rather than beside them. */}
        <div
            aria-hidden
            className="pointer-events-none absolute top-1/2 -right-[22rem] hidden w-[64rem] -translate-y-1/2 lg:block xl:-right-64"
        >
            <Orbit className="h-auto w-full" />
        </div>

        {/* `z-10` keeps the copy above the mobile drawing. The orbit
            block below is a later sibling, so without it the spilling
            hairlines would paint over this text rather than behind it. */}
        <div className="relative z-10 max-w-xl">
            <p className="type-label text-dim">{site.role}</p>

            <h1 className="mt-5 text-[clamp(2.1rem,6vw,3.1rem)] leading-[1.06] font-medium tracking-[-0.035em]">
                {bio.greeting}
            </h1>

            {/* The one line that gets the serif, and the only place on
                the page where the type changes voice. */}
            <p className="type-quiet mt-4 text-[clamp(1.5rem,4.4vw,2.1rem)] leading-[1.22] text-balance">
                {bio.line}
            </p>

            <div className="mt-9 max-w-md space-y-4 text-[15px] leading-relaxed text-pretty text-dim">
                {bio.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                ))}
            </div>
        </div>

        {/* The phone framing. The drawing is the site's identity, so
            hiding it below `lg` left small screens as a plain list of
            text — which is most visitors seeing none of it.

            It sits below the copy rather than behind it (no legibility
            risk to manage) and bleeds the full width of the viewport,
            cancelling the page gutter. `slice` crops the landscape
            drawing into a short box instead of letterboxing it, so the
            core reads at a useful size without costing 450px of screen.

            The svg is deliberately LARGER than the box it sits in.
            `slice` scales to cover, so at 100% the drawing was pinned to
            the phone's width and rendered at about 0.43 — small and
            timid. Oversizing it to 165% and clipping the container zooms
            in to roughly 0.72 instead. That crops more of the outer
            rings, which is the same bargain the desktop framing makes by
            bleeding off the edge.

            The oversize tapers at `sm` because `slice` already scales
            with the box: a wider screen gets a bigger drawing for free,
            and holding 165% all the way to `lg` would render it at ~1.17
            on a tablet, where the rings stop fitting entirely.

            The box does NOT clip. The oversized svg spills roughly 80px
            above and below it, over the copy and into the next section,
            so the rings read as whole instead of ending at a hard edge.
            The spill costs no layout height — an absolute box cannot
            push anything down — so the spacing above and below is
            unaffected.

            Horizontal spill is still caught by `overflow-x: clip` on
            <html>, which is what keeps a wide drawing from letting mobile
            browsers pinch-zoom out past the layout viewport. */}
        <div
            aria-hidden
            className="pointer-events-none relative -mx-5 mt-10 h-64 sm:-mx-8 sm:h-80 lg:hidden"
        >
            <Orbit
                className="absolute top-1/2 left-1/2 h-[165%] w-[165%] -translate-x-1/2 -translate-y-1/2 sm:h-[125%] sm:w-[125%]"
                preserveAspectRatio="xMidYMid slice"
            />
        </div>
    </section>
);
