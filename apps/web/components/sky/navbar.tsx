'use client';

import { Menu, X } from 'lucide-react';
import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';

import { site } from '@/content/site';
import { cn } from '@/lib/utils';

const links = [
    { label: 'Things', href: '/#things' },
    { label: 'Me', href: '/#me' },
    { label: 'Tools', href: '/#tools' },
    { label: 'Say hi', href: '/#hello' },
] as const;

// A floating capsule, the way a 70s poster floats its type block on the
// sheet. pointer-events-none on the header so the page scrolls through
// the gaps; each capsule re-enables them.
const capsule =
    'pointer-events-auto rounded-full border-2 border-outline bg-surface shadow-[2px_2px_0_0_var(--color-outline)]';

export const SkyNavbar = () => {
    const [hidden, setHidden] = useState(false);
    const [open, setOpen] = useState(false);

    // useScroll() with NO arguments. Passing `target: ref` measures the
    // element's intersection with the viewport, which for a position:
    // fixed header is constant — the threshold would never fire.
    const { scrollY } = useScroll();
    useMotionValueEvent(scrollY, 'change', (y) => {
        const previous = scrollY.getPrevious() ?? 0;
        setHidden(y > previous && y > 160 && !open);
    });

    return (
        <motion.header
            // -160%, not -100%: the extra clears the offset ink shadow.
            animate={{ y: hidden ? '-160%' : 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="pointer-events-none fixed inset-x-0 top-4 z-[80] px-4 sm:px-6"
        >
            <nav
                aria-label="Primary"
                className="pointer-events-none mx-auto flex max-w-6xl items-center justify-between gap-3"
            >
                <Link
                    href="/"
                    className={cn(
                        capsule,
                        'flex items-center gap-2.5 px-4 py-2',
                    )}
                >
                    <span
                        aria-hidden
                        className="size-2.5 rounded-full bg-primary"
                    />
                    <span className="type-display-wide text-[13px] text-on-surface">
                        {site.wordmark}
                    </span>
                </Link>

                <div
                    className={cn(
                        capsule,
                        'hidden items-center gap-0.5 p-1.5 lg:flex',
                    )}
                >
                    {links.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="type-label rounded-full px-4 py-2 text-on-surface-variant transition-colors hover:bg-primary hover:text-[#3b2318]"
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={() => setOpen((value) => !value)}
                    aria-expanded={open}
                    aria-label={open ? 'Close menu' : 'Open menu'}
                    className={cn(capsule, 'p-2.5 text-on-surface lg:hidden')}
                >
                    {open ? <X size={16} /> : <Menu size={16} />}
                </button>
            </nav>

            {open ? (
                <div
                    className={cn(
                        capsule,
                        'mx-auto mt-3 max-w-6xl overflow-hidden rounded-2xl p-2 lg:hidden',
                    )}
                >
                    {links.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setOpen(false)}
                            className="type-label block rounded-xl px-4 py-3.5 text-on-surface-variant"
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>
            ) : null}
        </motion.header>
    );
};
