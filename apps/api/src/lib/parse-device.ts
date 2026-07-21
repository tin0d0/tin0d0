import { DeviceType } from '@tin0d0/common/types';

export type ParsedDevice = {
    deviceType: DeviceType;
    browserName: string | null;
    browserVersion: string | null;
    osName: string | null;
    osVersion: string | null;
};

// Lightweight UA sniff — good enough to populate the sessions row without
// pulling ua-parser-js. Trusts the client-declared name first since native
// apps know what they are; falls back to substring matches on UA.
export const parseDevice = (
    userAgent: string | null,
    clientName: string | null,
): ParsedDevice => {
    if (!userAgent && !clientName) return emptyDevice();
    return {
        deviceType: inferDeviceType(userAgent, clientName),
        browserName: matchBrowser(userAgent),
        browserVersion: matchBrowserVersion(userAgent),
        osName: matchOs(userAgent),
        osVersion: matchOsVersion(userAgent),
    };
};

const inferDeviceType = (
    userAgent: string | null,
    clientName: string | null,
): DeviceType => {
    if (clientName?.includes('ios')) return DeviceType.IOS;
    if (clientName?.includes('android')) return DeviceType.ANDROID;
    if (clientName?.includes('desktop')) return DeviceType.DESKTOP;
    if (!userAgent) return DeviceType.UNKNOWN;
    if (/iphone|ipad|ipod/i.test(userAgent)) return DeviceType.IOS;
    if (/android/i.test(userAgent)) return DeviceType.ANDROID;
    if (/electron/i.test(userAgent)) return DeviceType.DESKTOP;
    if (/mozilla|chrome|safari|firefox/i.test(userAgent)) return DeviceType.WEB;
    return DeviceType.UNKNOWN;
};

const matchBrowser = (ua: string | null): string | null => {
    if (!ua) return null;
    if (/edg\//i.test(ua)) return 'Edge';
    if (/chrome/i.test(ua)) return 'Chrome';
    if (/firefox/i.test(ua)) return 'Firefox';
    if (/safari/i.test(ua)) return 'Safari';
    return null;
};

const matchBrowserVersion = (ua: string | null): string | null => {
    if (!ua) return null;
    const match = ua.match(/(?:edg|chrome|firefox|safari)\/([\d.]+)/i);
    return match?.[1] ?? null;
};

const matchOs = (ua: string | null): string | null => {
    if (!ua) return null;
    if (/windows/i.test(ua)) return 'Windows';
    if (/mac os x/i.test(ua)) return 'macOS';
    if (/iphone|ipad|ipod/i.test(ua)) return 'iOS';
    if (/android/i.test(ua)) return 'Android';
    if (/linux/i.test(ua)) return 'Linux';
    return null;
};

const matchOsVersion = (ua: string | null): string | null => {
    if (!ua) return null;
    const match = ua.match(/(?:mac os x|android|cpu os|windows nt) ([\d._]+)/i);
    return match?.[1]?.replace(/_/g, '.') ?? null;
};

const emptyDevice = (): ParsedDevice => ({
    deviceType: DeviceType.UNKNOWN,
    browserName: null,
    browserVersion: null,
    osName: null,
    osVersion: null,
});
