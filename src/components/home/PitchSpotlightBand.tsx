"use client";

import Image from "next/image";
import { useUi } from "@/context/UiContext";
import type { SiteDictionary } from "@/data/types";

export function PitchSpotlightBand({ dict }: { dict: SiteDictionary }) {
  const { openSlide } = useUi();
  const { pitch } = dict;

  return (
    <section id="careercode" className="band band--paper pitch-band">
      <div className="band-head">
        <h2 className="band-title" data-split="lines">
          {pitch.title}
        </h2>
        <p className="band-meta">{pitch.format}</p>
      </div>

      <div className="pitch-banner" data-reveal="fade">
        <span className="pitch-badge">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4m0 4h.01" />
          </svg>
          <span>{pitch.badge}</span>
        </span>
        <span>{pitch.period}</span>
      </div>

      <div className="pitch-intro">
        <p className="pitch-hook" data-reveal="up">
          {pitch.hook}
        </p>
        <div className="pitch-summary" data-reveal="up" data-delay="0.08">
          <p>{pitch.summary}</p>
          <p className="pitch-disclaimer">{pitch.disclaimer}</p>
        </div>
      </div>

      <div className="pitch-stats" data-reveal="up">
        {pitch.stats.map((st) => (
          <div key={st.label} className="pitch-stat">
            <span className="pitch-stat__val">{st.value}</span>
            <div>
              <strong className="pitch-stat__label">{st.label}</strong>
              <p className="pitch-stat__note">{st.note}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="pitch-pillars" data-reveal="up">
        {pitch.pillars.map((pl) => (
          <article key={pl.title} className="pitch-pillar">
            <h3>{pl.title}</h3>
            <p>{pl.detail}</p>
          </article>
        ))}
      </div>

      <div className="pitch-slides-wrap" data-reveal="up">
        <p className="pitch-slides-cap">{pitch.deckCaption}</p>
        <div className="pitch-slides">
          {pitch.slides.map((sl) => (
            <button
              key={sl.src}
              type="button"
              className="pitch-slide-btn"
              onClick={() => openSlide(sl)}
              data-cursor="Zoom"
            >
              <div className="pitch-slide-btn__frame">
                <Image
                  src={sl.src}
                  alt={sl.title}
                  width={sl.width}
                  height={sl.height}
                  sizes="(max-width: 900px) 92vw, 30vw"
                  className="pitch-slide-btn__img"
                />
              </div>
              <span className="pitch-slide-btn__title">{sl.title}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
