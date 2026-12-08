import { Marker } from '@/components/draw/marker';
import { RollText } from '@/components/roll-text';
import { doiUrl, papers, proofs, type Paper } from '@/content/papers';

/* Papers, laid out like the `now` rows: number in the left column, name,
   then the links on the right. A row is not one anchor here, because
   it has two places to go (the zenodo record and the pdf), and anchors
   cannot nest. So the name links to the doi and the pdf gets its own
   label. */
export const Papers = () => (
    <section className="group/section py-16">
        <h2 className="type-label flex items-center gap-2 text-dim">
            <Marker kind="page" />
            papers
        </h2>

        <ol className="mt-6">
            {papers.map((paper, index) => (
                <li
                    key={paper.doi}
                    className="border-t border-hair/12 last:border-b"
                >
                    <PaperRow paper={paper} index={index} />
                </li>
            ))}
        </ol>

        <a
            href={proofs.href}
            target="_blank"
            rel="noreferrer"
            className="group type-label mt-5 inline-flex items-baseline gap-2 text-dim transition-colors duration-300 hover:text-type"
        >
            <span aria-hidden>↳</span>
            <RollText text={proofs.label} />
        </a>
    </section>
);

const PaperRow = ({ paper, index }: { paper: Paper; index: number }) => (
    <div className="flex items-baseline gap-4 py-4">
        <span className="type-label w-16 shrink-0 text-dim">
            {String(index + 1).padStart(2, '0')}
        </span>

        <div className="min-w-0 flex-1 text-[15px] leading-snug">
            <a
                href={doiUrl(paper.doi)}
                target="_blank"
                rel="noreferrer"
                title={paper.title}
                className="underline decoration-transparent underline-offset-4 transition-colors duration-300 hover:decoration-current"
            >
                {paper.name}
            </a>
            <p className="type-label mt-1 text-dim">{paper.topics}</p>
        </div>

        <span className="type-label flex shrink-0 gap-3 text-dim">
            <a
                href={`/papers/${paper.pdf}`}
                target="_blank"
                rel="noreferrer"
                className="group transition-colors duration-300 hover:text-type"
            >
                <RollText text="pdf" />
            </a>
            <a
                href={doiUrl(paper.doi)}
                target="_blank"
                rel="noreferrer"
                className="group transition-colors duration-300 hover:text-type"
            >
                <RollText text="zenodo" />
            </a>
        </span>
    </div>
);
