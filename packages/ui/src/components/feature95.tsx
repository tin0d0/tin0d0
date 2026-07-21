import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

interface Feature95Props {
    className?: string;
}

const FEATURE95_TABS = [
    {
        title: 'Set up your data collection',
        description:
            'Configure your input sources and streamline data management.',
        image: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/placeholder-dark-1.svg',
    },
    {
        title: 'Generate custom reports',
        description:
            'Easily create and share detailed analytics reports across teams.',
        image: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/placeholder-dark-2.svg',
    },
    {
        title: 'Automate your processes',
        description:
            'Set up automated workflows for handling and processing data effortlessly.',
        image: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/placeholder-dark-3.svg',
    },
    {
        title: 'Share insights with stakeholders',
        description:
            'Provide transparent reporting with your custom-built dashboard.',
        image: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/placeholder-dark-1.svg',
    },
] as const;

const Feature95 = ({ className }: Feature95Props) => {
    return (
        <section className={cn('py-32', className)}>
            <div className="container">
                <div className="mb-16 max-w-xl">
                    <Badge variant="outline">Start your journey</Badge>
                    <h2 className="mt-6 mb-3 text-3xl font-medium tracking-tight text-balance md:text-4xl">
                        Build your custom workflow in no time
                    </h2>
                    <p className="text-pretty text-muted-foreground">
                        Deploy a fully optimized system and upgrade your current
                        setup.
                    </p>
                </div>
                <div>
                    <Tabs defaultValue="0" className="flex-col">
                        <TabsList
                            variant="line"
                            className="relative grid !h-auto w-full items-start gap-6 rounded-none p-0 lg:grid-cols-4"
                        >
                            <div className="absolute top-7 right-0 left-4 hidden h-px bg-linear-to-r from-input from-80% to-transparent lg:block"></div>
                            <div className="absolute top-0 bottom-0 left-3.5 w-px bg-gradient-to-b from-input from-80% to-transparent lg:hidden"></div>
                            {FEATURE95_TABS.map((tab, index) => (
                                <TabsTrigger
                                    key={index}
                                    value={index.toString()}
                                    className="group pointer-events-none flex !h-auto flex-col items-stretch rounded-none border-none p-0 whitespace-normal text-foreground after:hidden lg:pointer-events-auto"
                                >
                                    <div className="flex gap-4 rounded-md text-left hover:bg-muted lg:block lg:p-4">
                                        <div className="flex flex-col items-center lg:contents">
                                            <span className="flex size-7 shrink-0 items-center justify-center rounded-full border bg-background font-mono text-xs font-medium lg:group-data-[state=active]:bg-primary lg:group-data-[state=active]:text-background lg:group-data-[state=active]:ring lg:group-data-[state=active]:ring-muted-foreground/40">
                                                {index + 1}
                                            </span>
                                        </div>
                                        <div>
                                            <h3 className="mb-1 font-semibold text-foreground lg:mt-4">
                                                {tab.title}
                                            </h3>
                                            <p className="text-foreground-muted text-sm font-normal">
                                                {tab.description}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-6 block rounded-md border bg-muted p-2 lg:hidden">
                                        <div className="aspect-video">
                                            <img
                                                src={tab.image}
                                                alt="placeholder"
                                                className="h-full w-full rounded-md border object-cover"
                                            />
                                        </div>
                                    </div>
                                </TabsTrigger>
                            ))}
                        </TabsList>
                        {FEATURE95_TABS.map((tab, index) => (
                            <TabsContent
                                key={index}
                                value={index.toString()}
                                className="mt-10 hidden rounded-xl border bg-muted p-3 lg:block"
                            >
                                <div className="aspect-video">
                                    <img
                                        src={tab.image}
                                        alt="placeholder"
                                        className="h-full w-full rounded-xl border object-cover shadow"
                                    />
                                </div>
                            </TabsContent>
                        ))}
                    </Tabs>
                </div>
            </div>
        </section>
    );
};

export { Feature95 };
