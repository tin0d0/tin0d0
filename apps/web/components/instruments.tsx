'use client';

import { useEffect, useState } from 'react';

import { usePresenceContext } from '@/components/presence-provider';
import { site } from '@/content/site';

/* The footer instrument bar. Everything here is measured, nothing is
   decorative, and every value is real — the load time is the browser's
   own number, the clock is Detroit's, the counts come off the socket.

   The rule the whole bar obeys: an instrument that cannot read renders
   NOTHING. No zeroes, no dashes, no "offline" pill. A gauge stuck at
   zero is a worse lie than a gauge that is absent, and the gateway going
   down must not leave a "0 online" on the page implying nobody comes
   here. */

export const Instruments = () => (
    <div className="type-label flex flex-wrap items-center gap-x-5 gap-y-2 text-dim">
        <LocalTime />
        <LoadTime />
        <Visits />
        <Online />
    </div>
);

/* Detroit's time, not the visitor's — it says where I am, which is the
   only reason to put a clock on a personal site. */
const LocalTime = () => {
    const [now, setNow] = useState<string | null>(null);

    useEffect(() => {
        const tick = () =>
            setNow(
                new Intl.DateTimeFormat('en-GB', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false,
                    timeZone: site.timeZone,
                }).format(new Date()),
            );
        tick();
        const timer = setInterval(tick, 1000);
        return () => clearInterval(timer);
    }, []);

    // Rendered only after mount: the server has no idea what time it is
    // where the visitor is reading, and formatting on both sides would
    // guarantee a hydration mismatch on the seconds digit.
    if (!now) return null;
    return (
        <span className="tabular">
            detroit <span className="text-type">{now}</span>
        </span>
    );
};

const LoadTime = () => {
    const [ms, setMs] = useState<number | null>(null);

    useEffect(() => {
        const [entry] = performance.getEntriesByType(
            'navigation',
        ) as PerformanceNavigationTiming[];
        if (!entry) return;
        // domContentLoadedEventEnd rather than loadEventEnd: it is the
        // moment the page was usable, which is the honest number, and it
        // does not wait on fonts that were already cached.
        const value = Math.round(entry.domContentLoadedEventEnd);
        if (value > 0) setMs(value);
    }, []);

    if (ms === null) return null;
    return (
        <span className="tabular">
            loaded in <span className="text-type">{ms}</span> ms
        </span>
    );
};

const Visits = () => {
    const { visits } = usePresenceContext();
    if (visits === null) return null;
    return (
        <span className="tabular">
            <Odometer value={visits} /> visits in 30 days
        </span>
    );
};

const Online = () => {
    const { online } = usePresenceContext();
    if (online === null) return null;
    return (
        <span className="tabular inline-flex items-center gap-2">
            {/* The only orange on the page, and the rule that earns it:
                if it does not change on its own, it is never orange. */}
            <span
                className="size-1.5 rounded-full bg-orange motion-safe:animate-[tin-pulse_2.4s_ease-in-out_infinite]"
                aria-hidden
            />
            <span className="text-type">{online}</span>
            {online === 1 ? 'person here' : 'people here'}
        </span>
    );
};

/* Digits that roll rather than swap.

   Each column is a strip of 0–9 translated to the right digit, so an
   incrementing counter animates in place instead of flickering. Padded
   to a stable width for the same reason the whole bar is tabular: a
   number that changes width drags the rest of the line around with it. */
const Odometer = ({ value }: { value: number }) => {
    const digits = String(value).padStart(3, '0').split('');
    return (
        <span className="inline-flex text-type" aria-label={String(value)}>
            {digits.map((digit, index) => (
                <span
                    key={index}
                    aria-hidden
                    className="inline-block h-[1.4em] w-[0.6em] overflow-clip"
                >
                    <span
                        className="flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.2,0,0,1)]"
                        style={{
                            transform: `translateY(-${Number(digit) * 1.4}em)`,
                        }}
                    >
                        {Array.from({ length: 10 }, (_, n) => (
                            <span key={n} className="h-[1.4em] leading-[1.4em]">
                                {n}
                            </span>
                        ))}
                    </span>
                </span>
            ))}
        </span>
    );
};
