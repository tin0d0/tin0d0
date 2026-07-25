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
    </section>
);
