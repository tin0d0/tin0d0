import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Shared by our own components and by every @tin0d0/ui primitive — those
// files import '@/lib/utils', which resolves through this app's tsconfig
// paths, so this module must exist in each consumer.
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
