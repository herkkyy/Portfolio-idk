"use client";

import { useRef, useState } from "react";
import Image from "next/image";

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
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const toggle = () => {
    if (!active) {
      setActive(true);
      setPlaying(true);
      return;
    }
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <div className="case-media-stage" data-reveal="up">
      <div className="case-media-frame">
        {!active ? (
          <Image
            src={poster}
            alt={`${title} ${mediaLabel}`}
            width={1600}
            height={900}
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 900px) 94vw, 90vw"
            className="case-media-img"
            data-critical
          />
        ) : (
          <video
            ref={videoRef}
            src={video}
            poster={poster}
            autoPlay
            loop
            muted
            playsInline
            className="case-media-video"
          />
        )}
      </div>

      <div className="case-media-bar">
        <div>
          <strong style={{ display: "block", fontSize: "0.85rem" }}>
            {mediaLabel}
          </strong>
          <p className="case-media-disclaimer">{disclaimer}</p>
        </div>

        <button
          type="button"
          onClick={toggle}
          className="btn-fill btn-fill--inv"
          data-fill
        >
          <span className="btn-fill__bg" aria-hidden="true" />
          <span>{active && playing ? pauseLabel : playLabel}</span>
        </button>
      </div>
    </div>
  );
}
