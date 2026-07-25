import { CopyEmail } from '@/components/copy-email';
import { Marker } from '@/components/draw/marker';
import { site } from '@/content/site';
import { socials } from '@/content/socials';

/* The end cap. No form, no calendar link, no "let's work together" —
   an email address and three handles, which is the whole ask. */
export const Hello = () => (
    <section className="group/section py-16">
        <h2 className="type-label flex items-center gap-2 text-dim">
            <Marker kind="dot" />
            say hi
        </h2>

        <p className="type-quiet mt-6 max-w-md text-[clamp(1.3rem,3.4vw,1.7rem)] leading-[1.28] text-balance">
            found something you liked? tell me. i like hearing that things get
            used.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <CopyEmail email={site.email} />
            {socials.map((social) => (
                <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="me noreferrer"
                    className="link-hair text-[15px]"
                >
                    {social.label}
                </a>
            ))}
        </div>
    </section>
);
