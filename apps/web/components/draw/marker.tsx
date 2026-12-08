/* Section markers. A hairline glyph in place of a rule or a bullet, so
   even the smallest furniture on the page belongs to the drawing set
   rather than to a UI kit.

   Each one answers when the pointer is anywhere in its section (see
   `.marker-glyph` in globals.css) — a small acknowledgement that the
   heading is a live thing and not a printed label. The parent heading
   has to carry `group/section` for that to fire. */
export const Marker = ({ kind }: { kind: 'dot' | 'arc' | 'cross' | 'page' }) => (
    <svg
        aria-hidden
        viewBox="0 0 12 12"
        className="size-3 shrink-0 text-hair"
        fill="none"
    >
        {kind === 'dot' && (
            <>
                <circle
                    className="hair-structure marker-glyph"
                    cx="6"
                    cy="6"
                    r="4.5"
                    strokeWidth="0.75"
                />
                <circle
                    className="marker-glyph"
                    cx="6"
                    cy="6"
                    r="1.4"
                    fill="currentColor"
                    fillOpacity="var(--hair-anchor)"
                />
            </>
        )}
        {kind === 'arc' && (
            <path
                className="hair-structure marker-glyph"
                d="M1 10 A9 9 0 0 1 10 1"
                strokeWidth="0.75"
                strokeLinecap="round"
            />
        )}
        {kind === 'cross' && (
            <>
                <line
                    className="hair-structure marker-glyph"
                    x1="6"
                    y1="1"
                    x2="6"
                    y2="11"
                    strokeWidth="0.75"
                />
                <line
                    className="hair-structure marker-glyph"
                    x1="1"
                    y1="6"
                    x2="11"
                    y2="6"
                    strokeWidth="0.75"
                />
            </>
        )}
        {kind === 'page' && (
            <>
                <path
                    className="hair-structure marker-glyph"
                    d="M2.5 1 H7.5 L9.5 3 V11 H2.5 Z"
                    strokeWidth="0.75"
                    strokeLinejoin="round"
                />
                <line
                    className="hair-structure marker-glyph"
                    x1="4.25"
                    y1="6"
                    x2="7.75"
                    y2="6"
                    strokeWidth="0.75"
                />
                <line
                    className="hair-structure marker-glyph"
                    x1="4.25"
                    y1="8.25"
                    x2="7.75"
                    y2="8.25"
                    strokeWidth="0.75"
                />
            </>
        )}
    </svg>
);
