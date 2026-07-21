import type { ReactNode } from 'react';

import { Transmission } from '@/components/home/transmission';
import { SkyMotionConfig } from '@/components/sky/motion-config';
import { SkyNavbar } from '@/components/sky/navbar';
import { SkyConductor } from '@/components/sky/sky-conductor';
import { SmoothScroll } from '@/components/sky/smooth-scroll';

// Every page's chrome. Pages render their sections and nothing else —
// no <main>, no nav, no footer.
//
// The conductor sits OUTSIDE .solar: it paints raw hex, and keeping it
// out of the pinned scope means a future token edit can't accidentally
// repaint the paper.
//
// The `.solar` class is load-bearing — every palette variable this site
// uses is declared there and nowhere else. Drop it and `bg-primary`
// silently falls back to @tin0d0/ui's near-black default.
export const SkyShell = ({
    children,
    contact = true,
    // The home hero owns its own top spacing; inner pages need to clear
    // the fixed navbar.
    padded = true,
}: {
    children: ReactNode;
    contact?: boolean;
    padded?: boolean;
}) => (
    <>
        <SmoothScroll />
        <SkyConductor />
        <SkyMotionConfig>
            <div className="solar text-on-surface">
                <SkyNavbar />
                <main
                    id="main"
                    className={padded ? 'pt-24 lg:pt-32' : undefined}
                >
                    {children}
                </main>
                {contact ? <Transmission /> : <div className="h-20" />}
            </div>
        </SkyMotionConfig>
    </>
);
