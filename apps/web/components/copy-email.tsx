'use client';

import { useEffect, useState } from 'react';

/* The email, and a copy that confirms in the serif.

   It stays an `<a href="mailto:">` underneath, so a middle-click, a
   right-click "copy link", and JS being off all still work — the copy
   behaviour is an enhancement layered on a working link, not a
   replacement for one. */
export const CopyEmail = ({ email }: { email: string }) => {
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(false), 1600);
        return () => clearTimeout(timer);
    }, [copied]);

    return (
        <a
            href={`mailto:${email}`}
            onClick={(event) => {
                // No clipboard API (or permission denied) → fall through
                // to the mailto, which is the behaviour someone who
                // clicked a mail link expected anyway.
                if (!navigator.clipboard) return;
                event.preventDefault();
                navigator.clipboard
                    .writeText(email)
                    .then(() => setCopied(true))
                    .catch(() => {
                        window.location.href = `mailto:${email}`;
                    });
            }}
            className="link-hair relative text-[15px]"
        >
            <span className={copied ? 'invisible' : undefined}>{email}</span>
            {copied && (
                <span
                    className="type-quiet absolute inset-0 flex items-center"
                    // Announced once, rather than the address being
                    // re-read as it swaps back and forth.
                    role="status"
                >
                    copied
                </span>
            )}
        </a>
    );
};
