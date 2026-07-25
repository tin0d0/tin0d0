import { Orbit } from '@/components/draw/orbit';
import { bio } from '@/content/bio';
import { site } from '@/content/site';

/* The whole argument of the site, in about twelve words, with a drawing
   falling off the right edge behind it.

   The orbit is deliberately allowed to bleed past the content column and
   off the viewport. A diagram that fits neatly inside the text column
   reads as an illustration slotted into a layout; one that runs off the
   edge reads as a page torn out of something bigger. */
export const Hero = () => (
    <section className="relative pt-32 pb-28 sm:pt-40 sm:pb-36">
        {/* Sits behind the type and is hidden on small screens, where
            there is no room to the side — on a phone the drawing would
            land underneath the words rather than beside them, so that
            case gets its own framing further down.

            Big, and fully on screen. Those two are in tension and the
            resolution is to grow LEFT rather than right: the drawing is
            anchored to the container's right edge and extends back
            underneath the copy, instead of hanging past the viewport.

            An earlier version hung ~350px beyond the container, and
            `overflow-x: clip` on <html> sliced the outer tick collar
            clean off, so the rings stopped being rings. The rule for any
            future offset: the right edge must stay inside the viewport
            at EVERY breakpoint. The bleeds below are sized against the
            centring margin `max-w-5xl` leaves at each width — 160px at
            xl, 288px at 2xl — so they always have room. */}
        <div
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-0 hidden w-[60rem] -translate-y-1/2 lg:block xl:-right-28 xl:w-[70rem] 2xl:-right-40 2xl:w-[76rem]"
        >
            <Orbit className="h-auto w-full" />
        </div>

        <div className="relative max-w-xl">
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
            core reads at a useful size without costing 450px of screen. */}
        <div
            aria-hidden
            className="pointer-events-none relative -mx-5 mt-14 h-56 sm:-mx-8 sm:h-72 lg:hidden"
        >
            <Orbit
                className="absolute inset-0 h-full w-full"
                preserveAspectRatio="xMidYMid slice"
            />
        </div>
    </section>
);
