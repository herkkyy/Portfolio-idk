"use client";

import Image from "next/image";
import Link from "next/link";
import { useUi } from "@/context/UiContext";
import { getDictionary, prefixPath } from "@/data/site";
import type { Lang } from "@/data/types";

export function PitchCaseView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const { openSlide } = useUi();
  const pitch = dict.pitch;
  const L = dict.caseLabels;

  return (
    <article className="page-container case-article">
      <Link href={prefixPath(lang, "/work")} className="case-back">
        <span aria-hidden="true">←</span>
        <span>{L.backToWork} (04 / 04)</span>
      </Link>

      <p className="page-head__kicker" data-intro>
        {pitch.badge} · {pitch.period}
      </p>

      <h1 className="case-head-title" data-intro>
        {pitch.title}
      </h1>

      <p className="case-head-sub" data-intro>
        {pitch.format}
      </p>

      <div className="case-callout" data-reveal="up">
        {pitch.disclaimer}
      </div>

      <p className="pitch-summary-lead" data-reveal="up">
        {pitch.summary}
      </p>

      {/* 4 Verified KPI Projections */}
      <section className="pitch-stats-grid" data-reveal="up">
        {pitch.stats.map((st) => (
          <div key={st.label} className="pitch-stat-card">
            <span className="pitch-stat-card__val">{st.value}</span>
            <strong className="pitch-stat-card__lbl">{st.label}</strong>
            <p className="pitch-stat-card__note">{st.note}</p>
          </div>
        ))}
      </section>

      {/* 3 Strategic Product & Business Pillars */}
      <section className="pitch-pillars" data-reveal="up">
        {pitch.pillars.map((pl, idx) => (
          <div key={pl.title} className="pitch-pillar">
            <span className="pitch-pillar__idx">0{idx + 1}</span>
            <h2>{pl.title}</h2>
            <p>{pl.detail}</p>
          </div>
        ))}
      </section>

      {/* 3 Original Pitch Deck Slides (Zoomable) */}
      <section className="pitch-slides-section" data-reveal="up">
        <div className="section-bar">
          <div>
            <span className="section-bar__kicker">DECK · 03 FRAMES</span>
            <h2 className="section-bar__title">{pitch.deckCaption}</h2>
          </div>
        </div>

        <div className="pitch-slides-grid">
          {pitch.slides.map((sl) => (
            <button
              key={sl.src}
              type="button"
              className="pitch-slide-card"
              onClick={() =>
                openSlide({
                  src: sl.src,
                  title: sl.title,
                  caption: sl.caption,
                })
              }
            >
              <div className="pitch-slide-card__frame">
                <Image
                  src={sl.src}
                  alt={`${sl.title}: ${sl.caption}`}
                  width={sl.width}
                  height={sl.height}
                  sizes="(max-width: 900px) 92vw, 31vw"
                  className="pitch-slide-card__img"
                />
              </div>
              <div className="pitch-slide-card__meta">
                <strong>{sl.title}</strong>
                <span>{sl.caption}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <footer className="case-next-bar" data-reveal="up">
        <span>{L.nextCase}</span>
        <Link
          href={prefixPath(lang, "/work/obatin")}
          className="case-next-link"
        >
          01 · ObatIn
        </Link>
      </footer>
    </article>
  );
}
