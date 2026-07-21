import { Constellation } from '@/components/home/constellation';
import { Hero } from '@/components/home/hero';
import { Instrumentation } from '@/components/home/instrumentation';
import { Origin } from '@/components/home/origin';
import { StatusStrip } from '@/components/home/status-strip';
import { SkyShell } from '@/components/sky/shell';
import { projects } from '@/content/projects';
import { site } from '@/content/site';
import { socials } from '@/content/socials';

const personLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: site.url,
    email: `mailto:${site.email}`,
    jobTitle: site.role,
    description: site.description,
    sameAs: socials.map((social) => social.href),
    knowsAbout: ['TypeScript', 'React', 'Cloudflare Workers', 'Postgres'],
};

const siteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    url: site.url,
    description: site.description,
    hasPart: projects.map((project) => ({
        '@type': 'CreativeWork',
        name: project.name,
        description: project.tagline,
        url: `${site.url}/work/${project.slug}`,
    })),
};

const HomePage = () => (
    <>
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
        />
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd) }}
        />
        {/* The hero owns its own top spacing so the planet limb can fill
            the viewport — no shell padding above it. */}
        <SkyShell padded={false}>
            <Hero />
            <StatusStrip />
            <Origin />
            <Constellation />
            <Instrumentation />
        </SkyShell>
    </>
);

export default HomePage;
