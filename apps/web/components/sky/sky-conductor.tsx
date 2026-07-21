'use client';

import {
    motion,
    useReducedMotion,
    useScroll,
    useTransform,
} from 'motion/react';
import { useEffect, useState } from 'react';

import { Starfield } from './starfield';

// The page sits on one continuous fixed canvas. Sections stay
// transparent and simply declare whether they want the warm interlude;
// this component paints the result.
//
// Everything crossfades on OPACITY over pre-painted layers — never an
// animated background-color, which repaints instead of compositing.

type Ramp = { inputs: number[]; outputs: number[] };

// Build a piecewise-linear scroll → opacity ramp by measuring where the
// [data-warm] sections actually are. useTransform requires strictly
// increasing inputs, hence the Math.max(..., previous + 1) clamps — two
// short or overlapping sections would otherwise produce a flat or
// backwards segment.
const measureRamp = (): Ramp => {
    const inputs: number[] = [0];
    const outputs: number[] = [0];
    const viewport = window.innerHeight;
    const documentEnd = document.documentElement.scrollHeight;
    const sections = document.querySelectorAll<HTMLElement>('[data-warm]');

    for (const section of sections) {
        const box = section.getBoundingClientRect();
        const top = box.top + window.scrollY;
        const bottom = box.bottom + window.scrollY;

        const fadeInStart = Math.max(
            top - viewport * 0.8,
            (inputs.at(-1) ?? 0) + 1,
        );
        const fadeInEnd = Math.max(top - viewport * 0.3, fadeInStart + 1);
        inputs.push(fadeInStart, fadeInEnd);
        outputs.push(0, 1);

        // A final section that runs to the end of the document holds the
        // warm state through the footer instead of fading back out.
        if (bottom >= documentEnd - viewport * 0.25) break;

        const fadeOutStart = Math.max(bottom - viewport * 0.85, fadeInEnd + 1);
        const fadeOutEnd = Math.max(bottom - viewport * 0.3, fadeOutStart + 1);
        inputs.push(fadeOutStart, fadeOutEnd);
        outputs.push(1, 0);
    }

    return { inputs, outputs };
};

// Two enormous soft discs of ink bleeding through the paper. They give
// the cream some weather without ever becoming a "gradient background".
const Bloom = () => (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
        <div
            data-solar-animated
            className="absolute -top-[22%] -left-[12%] size-[64vw] rounded-full blur-[120px]"
            style={{
                background:
                    'radial-gradient(circle, rgba(243,125,89,0.28) 0%, rgba(243,125,89,0) 68%)',
                animation: 'solar-drift 42s ease-in-out infinite',
            }}
        />
        <div
            data-solar-animated
            className="absolute top-[38%] -right-[16%] size-[58vw] rounded-full blur-[130px]"
            style={{
                background:
                    'radial-gradient(circle, rgba(104,199,193,0.24) 0%, rgba(104,199,193,0) 68%)',
                animation: 'solar-drift 56s ease-in-out infinite 8s',
            }}
        />
    </div>
);

// Printed-paper texture: fibrous grain plus a few long scratches, the
// way a screen-printed poster picks up wear. Static — this is the single
// cheapest thing on the page and it does most of the work.
const Paper = () => (
    <>
        <div
            aria-hidden
            className="absolute inset-0 opacity-[0.22] mix-blend-multiply"
            style={{
                backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E\")",
            }}
        />
        <div
            aria-hidden
            className="absolute inset-0 opacity-[0.16] mix-blend-screen"
            style={{
                backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Cg stroke='%23ffffff' stroke-width='0.9' opacity='0.5' fill='none'%3E%3Cpath d='M40 520 L150 470'/%3E%3Cpath d='M320 90 L365 210'/%3E%3Cpath d='M470 350 L520 300'/%3E%3Cpath d='M90 180 L120 120'/%3E%3Cpath d='M540 520 L560 440'/%3E%3Cpath d='M210 600 L250 540'/%3E%3C/g%3E%3C/svg%3E\")",
                backgroundSize: '600px 600px',
            }}
        />
    </>
);

// Reduced-motion path: no scroll binding at all. An IntersectionObserver
// flips a plain CSS transition when a warm section is near the middle of
// the viewport.
const SettledWarmth = ({ className }: { className: string }) => {
    const [warm, setWarm] = useState(false);

    useEffect(() => {
        const visible = new Set<Element>();
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) visible.add(entry.target);
                    else visible.delete(entry.target);
                }
                setWarm(visible.size > 0);
            },
            { rootMargin: '-30% 0px -30% 0px' },
        );
        document
            .querySelectorAll('[data-warm]')
            .forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, []);

    return (
        <div
            aria-hidden
            className={`${className} transition-opacity duration-500 ${
                warm ? 'opacity-100' : 'opacity-0'
            }`}
        />
    );
};

export const SkyConductor = () => {
    const reduce = useReducedMotion();
    const { scrollY } = useScroll();
    const [ramp, setRamp] = useState<Ramp>({ inputs: [0], outputs: [0] });

    useEffect(() => {
        const remeasure = () => setRamp(measureRamp());
        remeasure();
        // Body growth from fonts, images and lazy content moves every
        // section — re-measure rather than trusting the first pass.
        const observer = new ResizeObserver(remeasure);
        observer.observe(document.body);
        return () => observer.disconnect();
    }, []);

    const warmth = useTransform(scrollY, ramp.inputs, ramp.outputs);

    return (
        <div
            aria-hidden
            className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#f9e9cb]"
        >
            <Bloom />

            {/* The interlude. Brown ink flooding the whole sheet, painted
                UNDER the stars so that when it lands the star chart is
                suddenly legible — on cream those same specks are cream
                and effectively invisible. */}
            {reduce ? (
                <SettledWarmth className="absolute inset-0 bg-[#764838]" />
            ) : (
                <motion.div
                    className="absolute inset-0 bg-[#764838] will-change-[opacity]"
                    style={{ opacity: warmth }}
                />
            )}

            <Starfield />

            {/* Vignette — the edge fall-off of a printed sheet. */}
            <div
                className="absolute inset-0 mix-blend-multiply"
                style={{
                    background:
                        'radial-gradient(ellipse 120% 82% at 50% 42%, transparent 42%, rgba(118,72,56,0.16) 100%)',
                }}
            />
            <Paper />
        </div>
    );
};
