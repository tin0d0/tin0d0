import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';

import { site } from '@/content/site';

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Deterministic pseudo-random so the card is byte-identical between
// builds — a card that reshuffles on every deploy busts every social
// cache for no reason.
const lcg = (seed: number) => () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
};

const BANDS = ['#f37d59', '#dd5341', '#68c7c1', '#764838', '#faca78'] as const;

const MOTIF = {
    width: 1200,
    height: 400,
    band: 44,
    pitch: 56,
    innerRadius: 50,
    cornerX: 292,
    cornerY: 344,
} as const;

const OVERSHOOT = 200;

// The real <Stripes> geometry, not an approximation of it. Satori cannot
// stroke an SVG element in the JSX tree, but it renders an <img> whose
// src is an SVG data URI through resvg — so the motif is built as real
// stroked arcs and handed over as an image. Same radius derivation as
// components/sky/stripes.tsx: band i's corner sits one pitch up-and-right
// of band i-1's, so its radius is one pitch smaller and every arc shares
// a centre. Diverge from that and the gaps pinch through the turn.
const stripesDataUri = (): string => {
    const { width, height, band, pitch, innerRadius, cornerX, cornerY } = MOTIF;
    const paths = BANDS.map((color, i) => {
        const x = cornerX + i * pitch;
        const y = cornerY - i * pitch;
        const r = innerRadius + (BANDS.length - 1 - i) * pitch;
        const d = `M ${width + OVERSHOOT} ${y} L ${x + r} ${y} A ${r} ${r} 0 0 1 ${x} ${y - r} L ${x} ${-OVERSHOOT}`;
        return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${band}" />`;
    }).join('');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${paths}</svg>`;
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
};

const OpengraphImage = async () => {
    // next/font only ever emits woff2 and Satori cannot parse it, so the
    // display cut is vendored as a static TTF instance. Read at build
    // time rather than fetched, so a build never depends on the network.
    const archivo = await readFile(
        join(process.cwd(), 'app/fonts/archivo-extrabold-semiexpanded.ttf'),
    );
    const random = lcg(20260721);

    return new ImageResponse(
        <div
            style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                position: 'relative',
                background: '#f9e9cb',
            }}
        >
            <img
                src={stripesDataUri()}
                width={MOTIF.width}
                height={MOTIF.height}
                style={{ position: 'absolute', left: 0, top: 0 }}
            />

            {/* A few paper specks, so the sheet is not flat. */}
            {Array.from({ length: 90 }, (_, i) => (
                <div
                    key={`speck-${i}`}
                    style={{
                        position: 'absolute',
                        left: `${random() * 100}%`,
                        top: `${random() * 100}%`,
                        width: 3,
                        height: 3,
                        borderRadius: 3,
                        background: '#764838',
                        opacity: 0.1 + random() * 0.12,
                    }}
                />
            ))}

            <div
                style={{
                    display: 'flex',
                    position: 'relative',
                    fontFamily: 'Archivo',
                    fontSize: 262,
                    letterSpacing: -7,
                    textTransform: 'uppercase',
                    color: '#3b2318',
                    lineHeight: 1,
                    padding: '0 64px 26px',
                }}
            >
                {site.wordmark}
            </div>
        </div>,
        {
            ...size,
            fonts: [
                {
                    name: 'Archivo',
                    data: archivo,
                    weight: 800,
                    style: 'normal',
                },
            ],
        },
    );
};

export default OpengraphImage;
