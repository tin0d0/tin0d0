import type { CSSProperties } from 'react';

import { cn } from '@/lib/utils';

/* A label whose characters roll up and are replaced by themselves when
   the row around it is hovered. The animation lives in `.roll*` in
   globals.css; this only builds the columns.

   It replaced an arrow that slid out on hover. An arrow is a label
   telling you a link is a link; this makes the label itself behave like
   one, which is the same information carried by the thing you were
   already looking at.

   The real text ships once, visually hidden, and every animated column
   is `aria-hidden`. Otherwise a screen reader would read the word twice
   over — once per copy in each column — and character-by-character at
   that. `aria-label` on a plain span is not reliably announced, so this
   uses actual text rather than an attribute.

   Requires an ancestor carrying `group`. */
export const RollText = ({
    text,
    className,
    stagger = 16,
}: {
    text: string;
    className?: string;
    /** Per-character delay in ms. Long labels want a smaller value or
     *  the tail of the word finishes noticeably late. */
    stagger?: number;
}) => (
    <span className={cn('relative', className)}>
        <span className="sr-only">{text}</span>
        <span aria-hidden className="roll">
            {[...text].map((character, index) => (
                <span
                    key={index}
                    className="roll-col"
                    style={
                        {
                            '--roll-delay': `${index * stagger}ms`,
                        } as CSSProperties
                    }
                >
                    <span className="roll-inner">
                        {/* Two copies: one leaving, one arriving. A
                            non-breaking space keeps word gaps from
                            collapsing to a zero-width column. */}
                        <span>{character === ' ' ? ' ' : character}</span>
                        <span>{character === ' ' ? ' ' : character}</span>
                    </span>
                </span>
            ))}
        </span>
    </span>
);
