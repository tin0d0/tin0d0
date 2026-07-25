/* Section markers. A hairline glyph in place of a rule or a bullet, so
   even the smallest furniture on the page belongs to the drawing set
   rather than to a UI kit. Deliberately tiny and easy to miss. */
export const Marker = ({ kind }: { kind: 'dot' | 'arc' | 'cross' }) => (
    <svg
        aria-hidden
        viewBox="0 0 12 12"
        className="size-3 shrink-0 text-hair"
        fill="none"
    >
        {kind === 'dot' && (
            <>
                <circle
                    className="hair-structure"
                    cx="6"
                    cy="6"
                    r="4.5"
                    strokeWidth="0.75"
                />
                <circle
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
                className="hair-structure"
                d="M1 10 A9 9 0 0 1 10 1"
                strokeWidth="0.75"
                strokeLinecap="round"
            />
        )}
        {kind === 'cross' && (
            <>
                <line
                    className="hair-structure"
                    x1="6"
                    y1="1"
                    x2="6"
                    y2="11"
                    strokeWidth="0.75"
                />
                <line
                    className="hair-structure"
                    x1="1"
                    y1="6"
                    x2="11"
                    y2="6"
                    strokeWidth="0.75"
                />
            </>
        )}
    </svg>
);
