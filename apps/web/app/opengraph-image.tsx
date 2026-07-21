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

const OpengraphImage = () => {
    const random = lcg(20260721);
    // Satori supports a flexbox subset only — no SVG strokes and no
    // filters — so the stripe motif is rebuilt out of plain boxes: a
    // horizontal run and a vertical run per band, meeting at a corner
    // that steps by one pitch each time. Same construction as the real
    // <Stripes>, different primitives.
    const band = 44;
    const pitch = 64;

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
                padding: 72,
            }}
        >
            {BANDS.map((color, i) => {
                const cornerX = 700 + i * pitch;
                const cornerY = 470 - i * pitch;
                return (
                    <div key={color} style={{ display: 'flex' }}>
                        <div
                            style={{
                                position: 'absolute',
                                left: cornerX,
                                top: cornerY,
                                width: 1200 - cornerX,
                                height: band,
                                background: color,
                            }}
                        />
                        <div
                            style={{
                                position: 'absolute',
                                left: cornerX,
                                top: 0,
                                width: band,
                                height: cornerY + band,
                                background: color,
                            }}
                        />
                    </div>
                );
            })}

            {/* A few paper specks, so the sheet is not flat. */}
            {Array.from({ length: 90 }, (_, i) => (
                <div
                    key={`speck-${i}`}
                    style={{
                        position: 'absolute',
                        left: `${random() * 62}%`,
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
                    flexDirection: 'column',
                    position: 'relative',
                    maxWidth: 640,
                }}
            >
                <div
                    style={{
                        fontSize: 22,
                        letterSpacing: 5,
                        textTransform: 'uppercase',
                        color: '#7a5e4c',
                    }}
                >
                    {site.location}
                </div>
                <div
                    style={{
                        fontSize: 96,
                        fontWeight: 800,
                        letterSpacing: -3,
                        textTransform: 'uppercase',
                        color: '#3b2318',
                        marginTop: 16,
                        lineHeight: 1,
                    }}
                >
                    {site.name}
                </div>
                <div
                    style={{
                        fontSize: 32,
                        color: '#dd5341',
                        marginTop: 18,
                    }}
                >
                    {site.tagline}
                </div>
            </div>
        </div>,
        size,
    );
};

export default OpengraphImage;
