"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { prefersReducedMotion } from "@/engine/env";
import { getCachedVideoBlobUrl } from "./ViewportVideo";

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
  const videoRef = useRef<HTMLVideoElement>(null);
  const [blobSrc, setBlobSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let cancelled = false;
    getCachedVideoBlobUrl(video).then((resolved) => {
      if (cancelled) return;
      setBlobSrc(resolved);
    });
    return () => {
      cancelled = true;
    };
  }, [video]);

  useEffect(() => {
    if (!blobSrc || prefersReducedMotion()) return;
    const v = videoRef.current;
    if (!v) return;
    v.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }, [blobSrc]);

  const toggle = () => {
    if (!blobSrc) {
      getCachedVideoBlobUrl(video).then((resolved) => setBlobSrc(resolved));
      return;
    }
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play()
        .then(() => setPlaying(true))
        .catch(() => {});
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <div className="case-media-stage" data-reveal="up">
      <div className="case-media-frame">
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
        {blobSrc ? (
          <video
            ref={videoRef}
            src={blobSrc}
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            onPlaying={() => {
              setReady(true);
              setPlaying(true);
            }}
            className={`case-media-video case-media-video--layer ${
              ready ? "is-ready" : ""
            }`}
          />
        ) : null}
      </div>

      <div className="case-media-bar">
        <div>
          <strong className="case-media-bar__label">{mediaLabel}</strong>
          <p className="case-media-disclaimer">{disclaimer}</p>
        </div>

        <button
          type="button"
          onClick={toggle}
          className="btn-fill btn-fill--ghost"
          data-fill
        >
          <span className="btn-fill__bg" aria-hidden="true" />
          <span>{playing ? pauseLabel : playLabel}</span>
        </button>
      </div>
    </div>
  );
}
