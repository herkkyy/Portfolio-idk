"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRollIcon } from "@/components/views/DossierPostView";
import { useUi } from "@/context/UiContext";
import { getDictionary, prefixPath } from "@/data/site";
import type { Lang } from "@/data/types";

export function PitchCaseView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const P = dict.pitch;
  const { openSlide } = useUi();
  const [slideIdx, setSlideIdx] = useState(0);

  const total = P.slides.length;
  const current = P.slides[slideIdx] || P.slides[0];
  const statA = P.stats[current.statIndices[0]];
  const statB = P.stats[current.statIndices[1]];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setSlideIdx((i) => (i + 1) % total);
      } else if (e.key === "ArrowLeft") {
        setSlideIdx((i) => (i - 1 + total) % total);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  return (
    <article className="pitch-page">
      <div className="pitch-page__top">
        <Link href={prefixPath(lang, "/work")} className="case-back u-link">
          <span aria-hidden="true">←</span>
          <span>{dict.caseLabels.backToWork} (04 / 04)</span>
        </Link>

        <span className="honesty-pill">{P.badge}</span>
      </div>

      <header className="pitch-page__head">
        <div>
          <h1 className="subpage-title">{P.title}</h1>
          <p className="subpage-sub">{P.hook}</p>
        </div>
        <span className="pitch-page__meta">{P.period} · {P.format}</span>
      </header>

      <div className="pitch-stage-grid">
        <div className="pitch-viewer">
          <div className="pitch-viewer__frame">
            <Image
              key={current.src}
              src={current.src}
              alt={current.title}
              width={current.width}
              height={current.height}
              priority
              fetchPriority="high"
              sizes="(max-width: 960px) 94vw, 60vw"
              className="pitch-viewer__img"
              data-critical
            />

            <div className="pitch-viewer__bar">
              <span className="pitch-viewer__count">
                SLIDE 0{slideIdx + 1} / 0{total}
              </span>

              <div className="pitch-viewer__controls">
                <button
                  type="button"
                  className="pitch-ctrl-btn"
                  onClick={() => setSlideIdx((i) => (i - 1 + total) % total)}
                >
                  {lang === "id" ? "‹ Sebelumnya" : "‹ Prev"}
                </button>
                <button
                  type="button"
                  className="pitch-ctrl-btn"
                  onClick={() => setSlideIdx((i) => (i + 1) % total)}
                >
                  {lang === "id" ? "Berikutnya ›" : "Next ›"}
                </button>
                <button
                  type="button"
                  className="pitch-ctrl-btn pitch-ctrl-btn--zoom"
                  onClick={() =>
                    openSlide({
                      src: current.src,
                      title: current.title,
                      caption: current.caption,
                    })
                  }
                >
                  {lang === "id" ? "Perbesar" : "Zoom"}
                </button>
              </div>
            </div>
          </div>

          <div
            className="pitch-filmstrip"
            role="tablist"
            aria-label="CareerCode pitch slides"
          >
            {P.slides.map((sl, idx) => (
              <button
                key={sl.src}
                type="button"
                role="tab"
                aria-selected={idx === slideIdx}
                className={`pitch-thumb ${idx === slideIdx ? "is-active" : ""}`}
                onClick={() => setSlideIdx(idx)}
              >
                <Image
                  src={sl.src}
                  alt={sl.title}
                  width={320}
                  height={180}
                  sizes="220px"
                  className="pitch-thumb__img"
                />
                <span className="pitch-thumb__label">
                  <strong>0{idx + 1}</strong> {sl.pillarTitle}
                </span>
              </button>
            ))}
          </div>
        </div>

        <aside className="pitch-brief">
          <div className="pitch-brief__card">
            <span className="pitch-brief__step">
              0{slideIdx + 1} · {current.title}
            </span>
            <h2 className="pitch-brief__title">{current.pillarTitle}</h2>
            <p className="pitch-brief__detail">{current.pillarDetail}</p>
            <p className="pitch-brief__caption">{current.caption}</p>
          </div>

          <div className="pitch-kpis">
            {[statA, statB].filter(Boolean).map((st) => (
              <div key={st.label} className="pitch-kpi">
                <strong className="pitch-kpi__val">{st.value}</strong>
                <span className="pitch-kpi__lbl">{st.label}</span>
                <small className="pitch-kpi__note">{st.note}</small>
              </div>
            ))}
          </div>

          <div className="case-callout">
            <strong className="case-callout__head">{P.badge}</strong>
            <p>{P.disclaimer}</p>
          </div>
        </aside>
      </div>

      <section className="pitch-summary-band" data-reveal="up">
        <h2 className="pitch-summary-band__head">
          {lang === "id" ? "Ringkasan semua metrik dek" : "Full pitch metric ledger"}
        </h2>
        <div className="pitch-all-stats">
          {P.stats.map((st) => (
            <div key={st.label} className="pitch-kpi">
              <strong className="pitch-kpi__val">{st.value}</strong>
              <span className="pitch-kpi__lbl">{st.label}</span>
              <small className="pitch-kpi__note">{st.note}</small>
            </div>
          ))}
        </div>
      </section>

      <div className="case-next">
        <span className="work-row__period">
          {dict.caseLabels.nextCase} · 01 / 04
        </span>
        <Link
          href={prefixPath(lang, "/work/obatin")}
          className="case-next__link u-link"
        >
          <span>ObatIn</span>
          <ArrowRollIcon />
        </Link>
      </div>
    </article>
  );
}
