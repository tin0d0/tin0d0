import type { Context } from 'hono';
import type { AppEnv } from '@/types/app-env';

export type RequestContext = {
    userAgent: string | null;
    ipAddress: string | null;
    countryCode: string | null;
    clientName: string | null;
    clientVersion: string | null;
    deviceName: string | null;
};

export const extractRequestContext = (c: Context<AppEnv>): RequestContext => ({
    userAgent: c.req.header('user-agent') ?? null,
    ipAddress:
        c.req.header('cf-connecting-ip') ??
        c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ??
        null,
    countryCode: c.req.header('cf-ipcountry') ?? null,
    clientName: c.req.header('x-client-name')?.toLowerCase() ?? null,
    clientVersion: c.req.header('x-client-version') ?? null,
    deviceName: c.req.header('x-device-name') ?? null,
});
