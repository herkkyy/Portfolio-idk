"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { ViewportVideo } from "@/components/ViewportVideo";
import { useUi } from "@/context/UiContext";
import { isTouch } from "@/engine/env";
import { getDictionary, prefixPath } from "@/data/site";
import type { Lang } from "@/data/types";
import styles from "./work/Work.module.css";

export function MotionLabView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const M = dict.motionlab;
  const { openReel, activeReel, cmdkOpen } = useUi();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setPreviewId(activeId), activeId ? 220 : 0);
    return () => window.clearTimeout(timer);
  }, [activeId]);

  return (
    <section className="stage-major" data-ghost-scope="motionlab">
      <div className="major-inner">
        <div className="major-top">
          <Link href={prefixPath(lang, "/")} className="major-back">
            <span aria-hidden="true">←</span>
            <span>{dict.nav.home}</span>
          </Link>
          <span className="major-role-chip">{M.roleLine}</span>
        </div>

        <header className="major-head">
          <h1 className="major-title">{M.heading}</h1>
          <p className="major-sub">{M.scopeSummary}</p>
          <p className="major-guardrail">{M.posterRuleNote}</p>
        </header>

        <div
          className={`major-rows ${styles.motionLab} ${activeId ? "has-active" : ""}`}
          onPointerLeave={() => {
            if (!isTouch()) setActiveId(null);
          }}
        >
          {M.reels.map((reel, idx) => {
            const isLit = activeId === reel.id;
            return (
              <article
                key={reel.id}
                data-no-pulse
                className={`major-row ${isLit ? "is-highlighted" : ""}`}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "touch") setActiveId(reel.id);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType !== "touch") {
                    setActiveId((cur) => (cur === reel.id ? null : cur));
                  }
                }}
              >
                <button
                  type="button"
                  className="major-row__trigger"
                  onFocus={(event) => {
                    if (event.currentTarget.matches(":focus-visible")) setActiveId(reel.id);
                  }}
                  onBlur={() =>
                    setActiveId((cur) => (cur === reel.id ? null : cur))
                  }
                  onClick={(event) => {
                    // On touch screens, first tap highlights & plays the preview; second tap opens screening modal
                    if (isTouch() && activeId !== reel.id) {
                      setActiveId(reel.id);
                      return;
                    }
                    openReel(M.reels, idx, event.currentTarget);
                  }}
                  aria-label={`${M.playLabel}: ${reel.title}`}
                >
                  <div className="major-row__info">
                    <span className="major-row__num">#{idx + 1}</span>

                    <div className="major-row__copy">
                      <span className="major-row__campaign">{reel.campaign}</span>
                      <h2 className="major-row__title">{reel.title}</h2>
                      <p className="major-row__hook">{reel.hook}</p>
                    </div>

                    <div className="major-row__meta">
                      <span className="major-pill">{reel.aspect}</span>
                      <span className="major-pill">{reel.duration}</span>
                      <span
                        className={`major-pill ${
                          reel.audio ? "major-pill--audio" : ""
                        }`}
                      >
                        {reel.audio ? M.audioTag : M.silentTag}
                      </span>
                      <span className="major-row__cta">{M.playLabel}</span>
                    </div>
                  </div>

                  <div
                    className={`major-row__screen ${
                      reel.aspect === "9:16" ? "is-portrait" : "is-wide"
                    }`}
                  >
                    <ViewportVideo
                      video={reel.video}
                      poster={reel.poster}
                      alt={reel.title}
                      width={reel.aspect === "9:16" ? 720 : 1280}
                      height={reel.aspect === "9:16" ? 1280 : 720}
                      sizes="(max-width: 900px) 92vw, 48vw"
                      priority={idx === 0}
                      paused={!isLit || previewId !== reel.id || !!activeReel || cmdkOpen}
                      className="major-row__video"
                    />
                  </div>
                </button>

                <div className="major-row__ext">
                  <button
                    type="button"
                    className="major-ig-link major-open-direct"
                    onClick={(event) => openReel(M.reels, idx, event.currentTarget)}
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
              </article>
            );
          })}
        </div>

        <section className="major-tools">
          <h2 className="major-tools__head">{M.toolsHeading}</h2>
          <div className="major-tools__grid">
            {M.tools.map((tool) => (
              <div key={tool.key} className="major-tool-card" data-no-pulse>
                <div className="major-tool-card__top">
                  <BrandIcon brand={tool.key} size={20} />
                  <strong>{tool.name}</strong>
                </div>
                <span className="major-tool-card__role">{tool.classification}</span>
                <p className="major-tool-card__detail">{tool.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
