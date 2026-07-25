'use client';

import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

/* MotionConfig is client-only, and it is the single place the site
   honours the OS reduced-motion setting for every Motion animation at
   once. It lives in its own file so the Shell around it can stay a
   server component — the footer and wordmark are static markup and have
   no business being shipped as JavaScript. */
export const MotionProvider = ({ children }: { children: ReactNode }) => (
    <MotionConfig reducedMotion="user">{children}</MotionConfig>
);
