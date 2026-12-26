import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandIcon } from "@/components/BrandIcon";
import { CaseMediaPlayer } from "@/components/CaseMediaPlayer";
import { ArrowRollIcon } from "@/components/views/DossierPostView";
import { WmsErdDiagram } from "@/components/WmsErdDiagram";
import { getDictionary, prefixPath } from "@/data/site";
import type { Lang } from "@/data/types";

export function CaseStudyView({ slug, lang }: { slug: string; lang: Lang }) {
  const dict = getDictionary(lang);
  const idx = dict.projects.findIndex((p) => p.slug === slug);
  if (idx < 0) notFound();

  const project = dict.projects[idx];
  const isLastBuilt = idx === dict.projects.length - 1;
  const nextTitle = isLastBuilt ? dict.pitch.title : dict.projects[idx + 1].title;
  const nextIndex = isLastBuilt ? "04" : dict.projects[idx + 1].index;
  const nextHref = isLastBuilt
    ? prefixPath(lang, "/work/careercode")
    : prefixPath(lang, `/work/${dict.projects[idx + 1].slug}`);
  const L = dict.caseLabels;

  return (
    <article className="case-article">
      <div className="pitch-page__top">
        <Link href={prefixPath(lang, "/work")} className="case-back u-link">
          <span aria-hidden="true">←</span>
          <span>
            {L.backToWork} ({project.index} / 04)
          </span>
        </Link>

        {project.badge ? (
          <span className="honesty-pill">{project.badge}</span>
        ) : null}
      </div>

      <h1 className="case-head-title" data-split="lines" data-intro>
        {project.title}
      </h1>
      <p className="case-head-sub">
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

      <div className="work-row__stack case-stack-row" data-stack-field>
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
                  <ArrowRollIcon />
                </a>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="case-next">
        <span className="work-row__period">
          {L.nextCase} · {nextIndex} / 04
        </span>
        <Link href={nextHref} className="case-next__link u-link">
          <span>{nextTitle}</span>
          <ArrowRollIcon />
        </Link>
      </div>
    </article>
  );
}
