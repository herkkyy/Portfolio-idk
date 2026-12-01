"use client";

import { BrandIcon } from "@/components/BrandIcon";
import { ViewportVideo } from "@/components/ViewportVideo";
import { useUi } from "@/context/UiContext";
import { getDictionary } from "@/data/site";
import type { Lang } from "@/data/types";

export function MotionLabView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const M = dict.motionlab;
  const { openReel } = useUi();

  return (
    <div className="stage-major">
      <div className="page-container stage-major__inner">
        <header className="major-head" data-intro>
          <p className="major-head__role">{M.roleLine}</p>
          <h1 className="major-head__title">{M.heading}</h1>
          <p className="major-head__scope">{M.scopeSummary}</p>
        </header>

        {/* This Was Major Wide-View Rows (#1 to #4) */}
        <div className="major-list">
          {M.reels.map((reel, idx) => (
            <article key={reel.id} className="major-row" data-reveal="up">
              <div className="major-row__idx" aria-hidden="true">
                #{idx + 1}
              </div>

              <button
                type="button"
                className={`major-row__stage ${
                  reel.aspect === "9:16" ? "major-row__stage--portrait" : ""
                }`}
                onClick={() => openReel(M.reels, idx)}
              >
                {reel.aspect === "9:16" ? (
                  <div
                    className="major-row__ambient"
                    style={{ backgroundImage: `url(${reel.poster})` }}
                    aria-hidden="true"
                  />
                ) : null}

                <ViewportVideo
                  src={reel.video}
                  poster={reel.poster}
                  alt={reel.title}
                  priority={idx === 0}
                  className={
                    reel.aspect === "9:16" ? "vp-video-wrap--portrait" : ""
                  }
                />

                <span className="major-row__screen-pill" aria-hidden="true">
                  {M.playLabel} · {reel.audio ? M.audioTag : M.silentTag}
                </span>
                <span className="sr-only">
                  {M.playLabel}: {reel.title}
                </span>
              </button>

              <div className="major-row__info">
                <div className="major-row__title-bar">
                  <h2 className="major-row__title">{reel.title}</h2>
                  <span className="major-row__year">2026</span>
                </div>

                <p className="major-row__campaign">{reel.campaign}</p>

                <div className="major-row__chips">
                  <span className="major-chip major-chip--blue">
                    {reel.aspect}
                  </span>
                  <span className="major-chip">{reel.duration}</span>
                  <span className="major-chip">{reel.audioLabel}</span>
                </div>

                <p className="major-row__hook">{reel.hook}</p>

                <div className="major-row__actions">
                  <button
                    type="button"
                    className="major-open-btn"
                    onClick={() => openReel(M.reels, idx)}
                  >
                    {M.playLabel}
                  </button>

                  {reel.reelUrl ? (
                    <a
                      href={reel.reelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="major-ig-link"
                    >
                      {M.igLinkLabel}
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Honest Production Workflow & Tool Classification */}
        <section className="major-tools" data-reveal="up">
          <h2 className="major-tools__heading">{M.toolsHeading}</h2>
          <div className="major-tools__grid">
            {M.tools.map((tool) => (
              <div key={tool.name} className="major-tool-card">
                <div className="major-tool-card__top">
                  <BrandIcon brand={tool.key} size={18} />
                  <strong>{tool.name}</strong>
                </div>
                <span className="major-tool-card__role">
                  {tool.classification}
                </span>
                <p className="major-tool-card__desc">{tool.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
