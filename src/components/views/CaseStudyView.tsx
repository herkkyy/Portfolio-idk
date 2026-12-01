import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandIcon } from "@/components/BrandIcon";
import { CaseMediaPlayer } from "@/components/CaseMediaPlayer";
import { WmsErdDiagram } from "@/components/WmsErdDiagram";
import { getDictionary, prefixPath } from "@/data/site";
import type { Lang } from "@/data/types";

export function CaseStudyView({ slug, lang }: { slug: string; lang: Lang }) {
  const dict = getDictionary(lang);
  const idx = dict.projects.findIndex((p) => p.slug === slug);
  if (idx < 0) notFound();

  const project = dict.projects[idx];
  const isLast = idx === dict.projects.length - 1;
  const nextHref = isLast
    ? prefixPath(lang, "/work/careercode")
    : prefixPath(lang, `/work/${dict.projects[idx + 1].slug}`);
  const nextTitle = isLast
    ? `04 · ${dict.pitch.title}`
    : `${dict.projects[idx + 1].index} · ${dict.projects[idx + 1].title}`;
  const L = dict.caseLabels;

  return (
    <article className="page-container case-article">
      <Link href={prefixPath(lang, "/work")} className="case-back">
        <span aria-hidden="true">←</span>
        <span>
          {L.backToWork} ({project.index} / 04)
        </span>
      </Link>

      <h1 className="case-head-title" data-intro>
        {project.title}
      </h1>
      <p className="case-head-sub" data-intro>
        {project.subtitle} · {project.summary}
      </p>

      <div className="case-meta-grid" data-reveal="up">
        <div className="case-meta-cell">
          <span>{L.role}</span>
          <strong>{project.role}</strong>
        </div>
        <div className="case-meta-cell">
          <span>{L.period}</span>
          <strong>{project.period}</strong>
        </div>
        <div className="case-meta-cell">
          <span>{L.teamBoundary}</span>
          <strong>{project.teamBoundary}</strong>
        </div>
      </div>

      <div className="stack-row" style={{ marginTop: "1.25rem" }}>
        {project.stack.map((s) => (
          <span key={s.name} className="stack-pill">
            {s.key ? <BrandIcon brand={s.key} size={14} /> : null}
            <span>{s.name}</span>
          </span>
        ))}
      </div>

      <CaseMediaPlayer
        poster={project.poster}
        video={project.video}
        title={project.title}
        mediaLabel={project.mediaLabel}
        disclaimer={project.mediaDisclaimer}
        playLabel={L.playPreview}
        pauseLabel={L.pausePreview}
      />

      <div className="scope-split" data-reveal="up">
        <section className="scope-box scope-box--mine">
          <h2>{L.myScope}</h2>
          <ul>
            {project.myScope.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="scope-box scope-box--team">
          <h2>{L.teamScope}</h2>
          <ul>
            {project.teamScope.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <div className="case-chapters">
        <section className="case-chapter" data-reveal="up">
          <h2 className="case-chapter__title">
            {project.chapters.problem.heading}
          </h2>
          <div className="case-chapter__body">
            {project.chapters.problem.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <div className="case-highlights">
              {project.chapters.problem.highlights.map((h) => (
                <div key={h.label} className="case-highlight">
                  <span>{h.label}</span>
                  <strong>{h.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="case-chapter" data-reveal="up">
          <h2 className="case-chapter__title">
            {project.chapters.architecture.heading}
          </h2>
          <div className="case-chapter__body">
            {project.chapters.architecture.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {project.chapters.architecture.hasWmsErd ? (
            <WmsErdDiagram
              lang={lang}
              title={L.erdTitle}
              subtitle={L.erdSubtitle}
            />
          ) : null}
        </section>

        <section className="case-chapter" data-reveal="up">
          <h2 className="case-chapter__title">
            {project.chapters.craft.heading}
          </h2>
          <div className="case-chapter__body">
            {project.chapters.craft.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {project.chapters.craft.callout ? (
              <div className="case-callout">{project.chapters.craft.callout}</div>
            ) : null}
          </div>
        </section>

        <section className="case-chapter" data-reveal="up">
          <h2 className="case-chapter__title">
            {project.chapters.outcome.heading}
          </h2>
          <div className="case-chapter__body">
            {project.chapters.outcome.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <div className="case-links">
              {project.links.map((lk) => (
                <a
                  key={lk.href}
                  href={lk.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-fill"
                  data-fill
                >
                  <span className="btn-fill__bg" aria-hidden="true" />
                  <span>{lk.label}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      </div>

      <footer className="case-next-bar" data-reveal="up">
        <span>{L.nextCase}</span>
        <Link href={nextHref} className="case-next-link">
          {nextTitle}
        </Link>
      </footer>
    </article>
  );
}
