import { Hello } from '@/components/home/hello';
import { Hero } from '@/components/home/hero';
import { Now } from '@/components/home/now';
import { Papers } from '@/components/home/papers';
import { Things } from '@/components/home/things';
import { Tools } from '@/components/home/tools';
import { Shell } from '@/components/shell';
import { doiUrl, papers } from '@/content/papers';
import { projects } from '@/content/projects';
import { site } from '@/content/site';
import { socials } from '@/content/socials';

// Person + WebSite, so anything reading the page structurally gets the
// same facts the copy states.
const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
        {
            '@type': 'Person',
            '@id': `${site.url}#person`,
            name: site.name,
            url: site.url,
            email: `mailto:${site.email}`,
            jobTitle: site.role,
            description: site.description,
            sameAs: socials.map((social) => social.href),
            knowsAbout: projects.map((project) => project.name),
        },
        {
            '@type': 'WebSite',
            '@id': `${site.url}#website`,
            url: site.url,
            name: site.name,
            description: site.description,
            publisher: { '@id': `${site.url}#person` },
        },
        ...papers.map((paper) => ({
            '@type': 'ScholarlyArticle',
            '@id': doiUrl(paper.doi),
            headline: paper.title,
            datePublished: paper.published,
            url: doiUrl(paper.doi),
            sameAs: `${site.url}/papers/${paper.pdf}`,
            author: { '@id': `${site.url}#person` },
        })),
    ],
};

const Home = () => (
    <>
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Shell>
            <Hero />
            <Now />
            <Things />
            <Papers />
            <Tools />
            <Hello />
        </Shell>
    </>
);

export default Home;
