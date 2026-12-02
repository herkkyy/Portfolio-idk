"use client";

import { useState } from "react";
import { ViewportVideo } from "./ViewportVideo";

export function CaseMediaPlayer({
  poster,
  video,
  title,
  mediaLabel,
  disclaimer,
  playLabel,
  pauseLabel,
}: {
  poster: string;
  video: string;
  title: string;
  mediaLabel: string;
  disclaimer: string;
  playLabel: string;
  pauseLabel: string;
}) {
  const [paused, setPaused] = useState(false);

  return (
    <div className="case-media-stage" data-reveal="up">
      <div className="case-media-frame">
        <ViewportVideo
          video={video}
          poster={poster}
          alt={`${title}: ${mediaLabel}`}
          width={1600}
          height={900}
          sizes="(max-width: 900px) 94vw, 90vw"
          priority
          paused={paused}
          className="case-media-vp"
        />
      </div>

      <div className="case-media-bar">
        <div>
          <strong className="case-media-bar__title">{mediaLabel}</strong>
          <p className="case-media-disclaimer">{disclaimer}</p>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="btn-fill btn-fill--ghost"
          data-fill
        >
          <span className="btn-fill__bg" aria-hidden="true" />
          <span>{paused ? playLabel : pauseLabel}</span>
        </button>
      </div>
    </div>
  );
}
