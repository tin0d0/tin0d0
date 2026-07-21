import { Star } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

const testimonials = [
    {
        id: 'testimonial-1',
        text: "We migrated our entire design system over a weekend. The component quality is outstanding and saved our team months of work. Couldn't recommend it more highly.",
        name: 'Sarah Chen',
        company: 'Vercel',
        avatar: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/avatar/avatar1.jpg',
    },
    {
        id: 'testimonial-2',
        text: "Finally, a component library that doesn't fight you. It just works.",
        name: 'Marcus Rivera',
        company: 'Stripe',
        avatar: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/avatar/avatar2.jpg',
    },
    {
        id: 'testimonial-3',
        text: 'The accessibility defaults are incredible. We passed our WCAG audit on the first try after switching, which has never happened before.',
        name: 'Priya Patel',
        company: 'Shopify',
        avatar: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/avatar/avatar3.jpg',
    },
    {
        id: 'testimonial-4',
        text: 'Cut our frontend development time by 40%. The theming system is incredibly flexible.',
        name: 'James Oluwole',
        company: 'Linear',
        avatar: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/avatar/avatar4.jpg',
    },
    {
        id: 'testimonial-5',
        text: 'Shipped our landing page in two days instead of two weeks. The blocks are production-ready out of the box.',
        name: 'Elena Vasquez',
        company: 'Supabase',
        avatar: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/avatar/avatar5.jpg',
    },
    {
        id: 'testimonial-6',
        text: "As a solo founder, this is the closest thing to having a full design team. Every component feels polished and intentional. I've tried a dozen UI libraries and nothing else comes close.",
        name: 'David Kim',
        company: 'Resend',
        avatar: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/avatar/avatar6.jpg',
    },
    {
        id: 'testimonial-7',
        text: "Our designers love it because it's beautiful. Our engineers love it because it's composable. That's rare to find in one library.",
        name: 'Aisha Mohammed',
        company: 'Clerk',
        avatar: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/avatar/avatar7.jpg',
    },
    {
        id: 'testimonial-8',
        text: 'We rebuilt our entire SaaS dashboard with these components in under a month. The dark mode support alone saved us weeks. Our customers immediately noticed the quality improvement.',
        name: 'Tom Anderson',
        company: 'Planetscale',
        avatar: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/avatar/avatar8.jpg',
    },
    {
        id: 'testimonial-9',
        text: 'The best investment we made this year. Paid for itself in the first sprint.',
        name: 'Lisa Nakamura',
        company: 'Railway',
        avatar: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/avatar/avatar9.jpg',
    },
];

interface Testimonial11Props {
    className?: string;
}

const Testimonial11 = ({ className }: Testimonial11Props) => {
    return (
        <section
            className={cn(
                'relative bg-muted bg-[linear-gradient(var(--muted)_0%,var(--background)_100%)] py-32',
                className,
            )}
        >
            <div className="container pb-16">
                <div className="flex flex-col items-start gap-12 sm:flex-row sm:items-center sm:justify-between sm:gap-32">
                    <div className="flex flex-1 flex-col items-start text-left">
                        <h2 className="my-6 text-2xl font-semibold text-pretty lg:text-4xl">
                            Loved by developers worldwide
                        </h2>
                        <p className="max-w-3xl text-muted-foreground lg:text-xl">
                            Thousands of teams ship faster with our components.
                            Here&apos;s what they have to say.
                        </p>
                    </div>
                    <div className="block shrink-0 flex-row gap-12 sm:flex sm:flex-col lg:flex-row lg:gap-24">
                        <div className="mr-8 mb-8 inline-block sm:mr-0 sm:mb-0">
                            <img
                                src="https://deifkwefumgah.cloudfront.net/shadcnblocks/block/logos/astro-wordmark.svg"
                                alt="placeholder logo"
                                className="mb-4 h-6 dark:invert"
                            />
                            <div className="flex items-center">
                                <div className="mr-4 shrink-0 text-sm font-semibold">
                                    4.8 / 5
                                </div>
                                <div className="flex items-center gap-0.5">
                                    <Star className="size-5 fill-primary stroke-none" />
                                    <Star className="size-5 fill-primary stroke-none" />
                                    <Star className="size-5 fill-primary stroke-none" />
                                    <Star className="size-5 fill-primary stroke-none" />
                                    <Star className="size-5 fill-primary stroke-none" />
                                </div>
                            </div>
                        </div>
                        <div className="mr-8 mb-8 inline-block sm:mr-0 sm:mb-0">
                            <img
                                src="https://deifkwefumgah.cloudfront.net/shadcnblocks/block/logos/vercel-wordmark.svg"
                                alt="placeholder logo"
                                className="mb-6 h-4 dark:invert"
                            />
                            <div className="flex items-center">
                                <div className="mr-4 shrink-0 text-sm font-semibold">
                                    4.8 / 5
                                </div>
                                <div className="flex items-center gap-0.5">
                                    <Star className="size-5 fill-primary stroke-none" />
                                    <Star className="size-5 fill-primary stroke-none" />
                                    <Star className="size-5 fill-primary stroke-none" />
                                    <Star className="size-5 fill-primary stroke-none" />
                                    <Star className="size-5 fill-primary stroke-none" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="container mt-16 sm:mt-0">
                <div className="w-full columns-1 gap-4 sm:columns-2 lg:columns-3 lg:gap-6 [&>div:nth-child(n+5)]:hidden sm:[&>div:nth-child(n+5)]:inline-block sm:[&>div:nth-child(n+9)]:hidden lg:[&>div:nth-child(n+9)]:inline-block">
                    {testimonials.map((testimonial) => (
                        <div
                            key={testimonial.id}
                            className="mb-4 inline-block w-full rounded-lg border border-border bg-background p-6 lg:mb-6"
                        >
                            <div className="flex flex-col">
                                <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
                                    &ldquo;{testimonial.text}&rdquo;
                                </p>
                                <div className="flex items-center gap-1 md:gap-2">
                                    <Avatar className="size-8 md:size-10">
                                        <AvatarImage src={testimonial.avatar} />
                                        <AvatarFallback>
                                            {testimonial.name}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="text-left">
                                        <p className="text-xs font-medium">
                                            {testimonial.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {testimonial.company}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="pointer-events-none absolute bottom-0 left-0 hidden w-full sm:block sm:h-[16.875rem] sm:bg-[linear-gradient(transparent_0%,hsl(var(--accent))_100%)] lg:h-56"></div>
        </section>
    );
};

export { Testimonial11 };
