import Link from 'next/link';

import { site } from '@/content/site';

/* The wordmark, and the site's best joke.

   `tin0d0` already contains two zeros, which are already circles, which
   are already the shape every diagram here is built around. On hover
   they stop being letters and become the focal dot — staggered, so it
   reads left to right like the rest of the drawing.

   The letters are split at render rather than the zeros being
   hard-coded to indices 3 and 5, so changing the wordmark cannot
   silently break the effect.

   The stagger travels as a custom property rather than as an inline
   `transition-delay`: the delay applies to the ::after dot, and
   transition-delay does not inherit into a pseudo-element. Custom
   properties do. */
export const Wordmark = () => (
    <Link
        href="/"
        aria-label={`${site.wordmark} — home`}
        className="group/mark type-label fixed top-5 left-5 z-50 text-dim transition-colors duration-200 hover:text-type sm:top-8 sm:left-8"
    >
        {/* One accessible copy of the word; the split letters below are
            decorative so a screen reader never spells it out. */}
        <span className="sr-only">{site.wordmark}</span>

        {[...site.wordmark].map((character, index) => (
            <span
                key={index}
                aria-hidden
                className={character === '0' ? 'wordmark-zero' : undefined}
                style={
                    character === '0'
                        ? ({
                              '--zero-delay': `${index * 45}ms`,
                          } as React.CSSProperties)
                        : undefined
                }
            >
                {character}
            </span>
        ))}
    </Link>
);
