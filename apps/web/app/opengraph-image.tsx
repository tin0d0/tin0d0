import { ImageResponse } from 'next/og';

import { site } from '@/content/site';

export const alt = `${site.name} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/* The social card: the convergence drawing, the wordmark, the line.

   Satori (which renders this) implements a subset of CSS and cannot
   stroke inline SVG children — it lays out flex boxes and rasterises
   text. So the drawing is handed over as a complete `<img>` whose src is
   a data URI, which goes to resvg instead and strokes correctly. That
   indirection is the whole trick, and it is why the geometry is a
   template string here rather than JSX.

   No fonts are loaded. Satori falls back to its bundled sans, which is
   close enough at this size and saves shipping a TTF in the repo purely
   to render one image. */

const FOCUS_X = 520;
const FOCUS_Y = 260;
const INBOUND_COUNT = 14;
const OUTBOUND_COUNT = 5;

const drawing = () => {
    const inbound = Array.from({ length: INBOUND_COUNT }, (_, index) => {
        const y = 34 + (index / (INBOUND_COUNT - 1)) * 452;
        return `<path d="M 16 ${y} C 214 ${y}, 392 ${FOCUS_Y}, ${FOCUS_X} ${FOCUS_Y}" stroke="#16150f" stroke-opacity="0.4" stroke-width="1" fill="none"/><circle cx="16" cy="${y}" r="2.6" fill="#16150f" fill-opacity="0.4"/>`;
    }).join('');

    const outbound = Array.from({ length: OUTBOUND_COUNT }, (_, index) => {
        const y = FOCUS_Y + (index - (OUTBOUND_COUNT - 1) / 2) * 55;
        return `<path d="M ${FOCUS_X} ${FOCUS_Y} C 624 ${FOCUS_Y}, 700 ${y}, 830 ${y} L 1168 ${y}" stroke="#16150f" stroke-opacity="0.55" stroke-width="1.1" fill="none"/><circle cx="1168" cy="${y}" r="4" fill="#16150f" fill-opacity="0.8"/>`;
    }).join('');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="520" viewBox="0 0 1200 520">
        <circle cx="${FOCUS_X}" cy="${FOCUS_Y}" r="210" stroke="#16150f" stroke-opacity="0.09" stroke-width="1" fill="none"/>
        <line x1="${FOCUS_X}" y1="6" x2="${FOCUS_X}" y2="514" stroke="#16150f" stroke-opacity="0.09" stroke-width="1"/>
        ${inbound}${outbound}
        <line x1="${FOCUS_X}" y1="${FOCUS_Y - 34}" x2="${FOCUS_X}" y2="${FOCUS_Y + 34}" stroke="#16150f" stroke-opacity="0.85" stroke-width="3"/>
        <circle cx="${FOCUS_X + 6}" cy="${FOCUS_Y}" r="5" fill="#2b6ef5"/>
    </svg>`;

    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const Image = () =>
    new ImageResponse(
        <div
            style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                position: 'relative',
                background: '#f1eee7',
            }}
        >
            <img
                src={drawing()}
                width={1200}
                height={520}
                style={{ position: 'absolute', top: 40, left: 0 }}
            />
            <div
                style={{
                    position: 'absolute',
                    bottom: 56,
                    left: 64,
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                <div
                    style={{
                        fontSize: 92,
                        letterSpacing: -4,
                        color: '#16150f',
                    }}
                >
                    {site.wordmark}
                </div>
                <div
                    style={{
                        marginTop: 6,
                        fontSize: 30,
                        color: '#8a877e',
                    }}
                >
                    {site.tagline}
                </div>
            </div>
        </div>,
        size,
    );

export default Image;
