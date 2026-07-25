'use client';

import { readGround, writeGround } from '@/lib/theme';

/* Paper ⇄ ink.

   Deliberately holds no React state. The glyph's appearance is driven
   entirely by the scope class on <html> via CSS, which means there is
   nothing for the server and client to disagree about — no hydration
   mismatch, no flash, no state to sync. The button only ever writes.

   The label is written to be true in both directions for the same
   reason: a label that changed with the theme would need state.

   Paper is the default for everyone and the system's colour-scheme is
   not consulted, so this button is the ONLY way the ground ever
   changes. */
export const GroundToggle = () => {
    return (
        <button
            type="button"
            aria-label="switch between paper and ink"
            title="switch between paper and ink"
            onClick={() =>
                writeGround(readGround() === 'ink' ? 'paper' : 'ink')
            }
            className="group fixed right-5 bottom-5 z-50 grid size-9 place-items-center rounded-full text-hair transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] hover:scale-110 active:scale-95 sm:right-8 sm:bottom-8"
        >
            <svg viewBox="0 0 20 20" className="size-5" fill="none">
                <circle
                    className="hair-structure transition-[stroke-opacity] duration-300 group-hover:[stroke-opacity:var(--hair-anchor)]"
                    cx="10"
                    cy="10"
                    r="7"
                    strokeWidth="0.75"
                />
                {/* The terminator. One half-disc that swings 180° when
                    the ground flips — a moon phase, not a sun/moon icon
                    pair. */}
                <path
                    className="ground-terminator"
                    d="M10 3 A7 7 0 0 0 10 17 Z"
                    fill="currentColor"
                    fillOpacity="var(--hair-anchor)"
                />
            </svg>
        </button>
    );
};
