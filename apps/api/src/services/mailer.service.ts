import { Resend } from 'resend';
import type { Context } from 'hono';
import type { AppEnv } from '@/types/app-env';

type SendInput = {
    c: Context<AppEnv>;
    to: string | string[];
    subject: string;
    html: string;
    text?: string;
};

// API-key-gated mailer. When RESEND_API_KEY is unset we log to the console
// instead of sending — same DSN-gated pattern as Sentry, so local dev and
// self-hosted deploys ship the same code path as production. Email
// flows (password reset, invitation) work end-to-end in dev without
// needing a Resend account.
const send = async ({
    c,
    to,
    subject,
    html,
    text,
}: SendInput): Promise<void> => {
    if (!c.env.RESEND_API_KEY) {
        console.warn(
            `[mailer] RESEND_API_KEY unset — would send to ${
                Array.isArray(to) ? to.join(', ') : to
            }: "${subject}"`,
        );
        return;
    }
    const resend = new Resend(c.env.RESEND_API_KEY);
    await resend.emails.send({
        from: c.env.MAIL_FROM,
        to,
        subject,
        html,
        text,
    });
};

export const mailerService = { send };
