import {
    Blocks,
    CalendarClock,
    ChartNoAxesCombined,
    SquarePen,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

const FEATURES_DATA = [
    {
        title: 'Smart Task Management',
        description:
            'Create, prioritize, and delegate tasks effortlessly. AI helps you identify what matters most with smart recommendations and automated workflows.',
        icon: SquarePen,
        image: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/placeholder-1.svg',
    },
    {
        title: 'Automated Scheduling',
        description:
            'Let AI find the best time slots for meetings, reminders, and tasks based on your calendar and working habits. Stay organized without the hassle.',
        icon: CalendarClock,
        image: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/placeholder-2.svg',
    },
    {
        title: 'Personalized Insights',
        description:
            'Track your productivity with AI-powered insights. Get weekly summaries and actionable tips to improve your workflow and manage workloads better.',
        icon: ChartNoAxesCombined,
        image: 'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/placeholder-3.svg',
    },
];
interface Feature167Props {
    className?: string;
}

const Feature167 = ({ className }: Feature167Props) => {
    return (
        <section className={cn('py-32', className)}>
            <div className="border-y">
                <div className="container flex flex-col gap-6 border-x py-4 max-lg:border-x lg:py-8">
                    <Badge variant="outline" className="w-fit gap-1">
                        <Blocks />
                        Features
                    </Badge>

                    <h2 className="text-3xl leading-tight tracking-tight text-balance md:text-4xl lg:text-6xl">
                        Smart productivity with AI
                    </h2>
                    <p className="max-w-[600px] text-muted-foreground">
                        Unlock smarter productivity with features that help you
                        manage tasks, time, and seamlessly.
                    </p>
                </div>
            </div>

            <div className="container border-x px-0">
                <Tabs
                    defaultValue={FEATURES_DATA[0].title}
                    className="flex flex-col items-stretch gap-0 divide-y rounded-none lg:flex-row! lg:divide-x lg:divide-y-0"
                >
                    <TabsList className="flex !h-auto w-full flex-col rounded-none border-b bg-transparent p-0 lg:w-1/3 lg:border-r lg:border-b-0">
                        {FEATURES_DATA.map((item, index, array) => (
                            <TabsTrigger
                                key={item.title}
                                value={item.title}
                                className={`group relative flex w-full rounded-none px-8 py-4 text-start whitespace-normal data-[state=active]:!shadow-none lg:px-6 lg:py-5 ${
                                    index !== array.length - 1 ? 'border-b' : ''
                                }`}
                            >
                                <div className="absolute bottom-[-1px] left-0 z-10 h-[2px] w-0 bg-linear-to-r from-blue-600 via-sky-300 to-transparent transition-all duration-300 group-data-[state=active]:w-1/2" />
                                <div className="flex w-full flex-col">
                                    <div className="flex items-center gap-1.5">
                                        <item.icon className="size-4" />
                                        <h3 className="text-lg tracking-tight">
                                            {item.title}
                                        </h3>
                                    </div>
                                    <p className="mt-2.5 text-sm text-muted-foreground">
                                        {item.description}
                                    </p>
                                </div>
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    <div className="relative flex-1">
                        <div className="h-[300px] lg:h-[400px]">
                            {FEATURES_DATA.map((item, index) => (
                                <TabsContent
                                    key={index}
                                    value={item.title}
                                    className="absolute inset-0 m-0 rounded-none p-6 transition-all duration-500 data-[state=inactive]:pointer-events-none data-[state=inactive]:opacity-0"
                                >
                                    <div className="flex h-full">
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                </TabsContent>
                            ))}
                        </div>
                    </div>
                </Tabs>
            </div>

            <div className="h-8 w-full border-y md:h-12 lg:h-[112px]">
                <div className="container h-full w-full border-x"></div>
            </div>
        </section>
    );
};

export { Feature167 };
