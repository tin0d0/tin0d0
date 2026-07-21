'use client';

import { useEffect, useState } from 'react';

// A ticking local clock in the hero's ephemeris line.
//
// The server renders `initial` and this renders exactly the same string
// until after hydration — computing the time during render would produce
// a server/client mismatch on every single load.
export const LocalTime = ({
    initial,
    timeZone,
}: {
    initial: string;
    timeZone: string;
}) => {
    const [time, setTime] = useState(initial);

    useEffect(() => {
        const format = () =>
            new Intl.DateTimeFormat('en-GB', {
                hour: '2-digit',
                minute: '2-digit',
                timeZone,
            }).format(new Date());

        setTime(format());
        const timer = window.setInterval(() => setTime(format()), 10_000);
        return () => window.clearInterval(timer);
    }, [timeZone]);

    return <span className="tabular-nums">{time}</span>;
};
