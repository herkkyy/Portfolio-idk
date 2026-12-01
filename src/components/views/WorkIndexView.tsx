"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { ViewportVideo } from "@/components/ViewportVideo";
import { getDictionary, prefixPath } from "@/data/site";
import type { Lang } from "@/data/types";

type WorkMode = "grid" | "wide" | "list";

export function WorkIndexView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const [mode, setMode] = useState<WorkMode>("grid");
  const pitch = dict.pitch;
  const coverSlide = pitch.slides[0];

  return (
    <section className="page-container work-catalog">
      <header className="page-head" data-intro>
        <div>
          <p className="page-head__kicker">{dict.workMeta}</p>
          <h1 className="page-head__title">{dict.meta.workTitle}</h1>
        </div>

        <div
          className="mode-dock"
          role="group"
          aria-label={lang === "id" ? "Mode tampilan karya" : "Work view mode"}
        >
          <button
            type="button"
            className={`mode-dock__btn ${mode === "grid" ? "is-on" : ""}`}
            aria-pressed={mode === "grid"}
            onClick={() => setMode("grid")}
          >
            {dict.workView.gridLabel}
          </button>
          <button
            type="button"
            className={`mode-dock__btn ${mode === "wide" ? "is-on" : ""}`}
            aria-pressed={mode === "wide"}
            onClick={() => setMode("wide")}
          >
            {dict.workView.wideLabel}
          </button>
          <button
            type="button"
            className={`mode-dock__btn ${mode === "list" ? "is-on" : ""}`}
            aria-pressed={mode === "list"}
            onClick={() => setMode("list")}
          >
            {dict.workView.listLabel}
          </button>
        </div>
      </header>

      {mode === "grid" ? (
        <div className="showcase-grid">
          {dict.projects.map((p, idx) => (
            <Link
              key={p.slug}
              href={prefixPath(lang, `/work/${p.slug}`)}
              className="lab-card"
            >
              <div className="lab-card__media">
                <ViewportVideo
                  src={p.video}
                  poster={p.poster}
                  alt={`${p.title}: ${p.subtitle}`}
                  priority={idx < 2}
                />
                <span className="lab-card__num" aria-hidden="true">
                  {p.index}
                </span>
              </div>

              <div className="lab-card__foot">
                <div className="lab-card__title-row">
                  <h2 className="lab-card__title">{p.title}</h2>
                  <div className="lab-card__tags" aria-hidden="true">
                    {p.cardTags.map((tag) => (
                      <span key={tag} className="lab-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="lab-card__line">{p.cardLine}</p>
              </div>
            </Link>
          ))}

          <Link
            href={prefixPath(lang, "/work/careercode")}
            className="lab-card lab-card--pitch"
          >
            <div className="lab-card__media">
              <Image
                src={coverSlide.src}
                alt={`${pitch.title}: ${pitch.badge}`}
                width={coverSlide.width}
                height={coverSlide.height}
                sizes="(max-width: 900px) 94vw, 46vw"
                className="lab-card__img"
              />
              <span className="lab-card__num" aria-hidden="true">
                04
              </span>
            </div>

            <div className="lab-card__foot">
              <div className="lab-card__title-row">
                <h2 className="lab-card__title">{pitch.title}</h2>
                <div className="lab-card__tags" aria-hidden="true">
                  {pitch.cardTags.map((tag) => (
                    <span key={tag} className="lab-tag lab-tag--spot">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <p className="lab-card__line">{pitch.cardLine}</p>
            </div>
          </Link>
        </div>
      ) : null}

      {mode === "wide" ? (
        <div className="wide-stack">
          {dict.projects.map((p, idx) => (
            <Link
              key={p.slug}
              href={prefixPath(lang, `/work/${p.slug}`)}
              className="wide-card"
            >
              <div className="wide-card__media">
                <ViewportVideo
                  src={p.video}
                  poster={p.poster}
                  alt={`${p.title}: ${p.subtitle}`}
                  priority={idx === 0}
                />
              </div>

              <div className="wide-card__meta">
                <div className="wide-card__top">
                  <span className="wide-card__idx" aria-hidden="true">
                    {p.index} / 04
                  </span>
                  <span className="lab-tag">{p.role}</span>
                </div>
                <h2 className="wide-card__title">{p.title}</h2>
                <p className="wide-card__sub">{p.cardLine}</p>

                <div className="stack-row" aria-hidden="true">
                  {p.stack.slice(0, 4).map((s) => (
                    <span key={s.name} className="stack-pill">
                      {s.key ? <BrandIcon brand={s.key} size={13} /> : null}
                      <span>{s.name}</span>
                    </span>
                  ))}
                </div>

                <span className="wide-card__cta">{dict.workView.openCase}</span>
              </div>
            </Link>
          ))}

          <Link
            href={prefixPath(lang, "/work/careercode")}
            className="wide-card"
          >
            <div className="wide-card__media">
              <Image
                src={coverSlide.src}
                alt={`${pitch.title}: ${pitch.badge}`}
                width={coverSlide.width}
                height={coverSlide.height}
                sizes="(max-width: 900px) 94vw, 58vw"
                className="lab-card__img"
              />
            </div>

            <div className="wide-card__meta">
              <div className="wide-card__top">
                <span className="wide-card__idx" aria-hidden="true">
                  04 / 04
                </span>
                <span className="lab-tag lab-tag--spot">{pitch.badge}</span>
              </div>
              <h2 className="wide-card__title">{pitch.title}</h2>
              <p className="wide-card__sub">{pitch.cardLine}</p>
              <span className="wide-card__cta">{dict.workView.openPitch}</span>
            </div>
          </Link>
        </div>
      ) : null}

      {mode === "list" ? (
        <div className="work-list-table" role="list">
          {dict.projects.map((p) => (
            <Link
              key={p.slug}
              href={prefixPath(lang, `/work/${p.slug}`)}
              className="work-list-row"
              role="listitem"
            >
              <span className="work-list-row__num">{p.index}</span>
              <div className="work-list-row__main">
                <strong>{p.title}</strong>
                <span>{p.subtitle}</span>
              </div>
              <span className="work-list-row__role">{p.role}</span>
              <span className="work-list-row__period">{p.period}</span>
              <span className="work-list-row__open">
                {dict.workView.openCase}
              </span>
            </Link>
          ))}

          <Link
            href={prefixPath(lang, "/work/careercode")}
            className="work-list-row"
            role="listitem"
          >
            <span className="work-list-row__num">04</span>
            <div className="work-list-row__main">
              <strong>{pitch.title}</strong>
              <span>{pitch.badge}</span>
            </div>
            <span className="work-list-row__role">Digital Business Pitch</span>
            <span className="work-list-row__period">{pitch.period}</span>
            <span className="work-list-row__open">
              {dict.workView.openPitch}
            </span>
          </Link>
        </div>
      ) : null}
    </section>
  );
}
