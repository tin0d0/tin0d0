'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Pill } from '@/components/sky/panel';

// Copy-to-clipboard for the contact address. The email itself is a plain
// mailto link rendered by the server next to this — the button is an
// affordance, never the only way to get the address.
export const CopyEmail = ({ email }: { email: string }) => {
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) return;
        const timer = window.setTimeout(() => setCopied(false), 1800);
        return () => window.clearTimeout(timer);
    }, [copied]);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
        } catch {
            // Clipboard is permission-gated and can simply refuse. The
            // mailto link beside this still works, so there is nothing
            // useful to tell the user.
        }
    };

    return (
        <button type="button" onClick={copy}>
            <Pill>
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy'}
            </Pill>
        </button>
    );
};
