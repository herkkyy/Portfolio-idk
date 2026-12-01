"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/engine/env";

const blobUrlCache = new Map<string, Promise<string>>();

export function getCachedVideoBlobUrl(src: string): Promise<string> {
  let cached = blobUrlCache.get(src);
  if (!cached) {
    cached = fetch(src)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => URL.createObjectURL(blob))
      .catch(() => src);
    blobUrlCache.set(src, cached);
  }
  return cached;
}

interface ViewportVideoProps {
  src: string;
  poster: string;
  className?: string;
  alt?: string;
  priority?: boolean;
}

export function ViewportVideo({
  src,
  poster,
  className = "",
  alt = "",
  priority = false,
}: ViewportVideoProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [blobSrc, setBlobSrc] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const wrap = wrapRef.current;
    if (!wrap) return;

    let cancelled = false;
    let dwellTimer: ReturnType<typeof setTimeout> | null = null;
    let isVisible = false;

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        const vid = videoRef.current;
        if (entry.isIntersecting) {
          if (dwellTimer) clearTimeout(dwellTimer);
          dwellTimer = setTimeout(() => {
            getCachedVideoBlobUrl(src).then((resolved) => {
              if (cancelled) return;
              setBlobSrc(resolved);
              requestAnimationFrame(() => {
                if (isVisible) videoRef.current?.play().catch(() => {});
              });
            });
          }, 140);
          if (vid && vid.src) {
            vid.play().catch(() => {});
          }
        } else {
          if (dwellTimer) {
            clearTimeout(dwellTimer);
            dwellTimer = null;
          }
          vid?.pause();
        }
      },
      { rootMargin: "180px 0px", threshold: 0.15 }
    );

    io.observe(wrap);
    return () => {
      cancelled = true;
      if (dwellTimer) clearTimeout(dwellTimer);
      io.disconnect();
      videoRef.current?.pause();
    };
  }, [src]);

  return (
    <div ref={wrapRef} className={`vp-video-wrap ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className="vp-video-wrap__poster"
      />
      {blobSrc ? (
        <video
          ref={videoRef}
          src={blobSrc}
          muted
          loop
          playsInline
          aria-hidden="true"
          onPlaying={() => setReady(true)}
          className={`vp-video-wrap__el ${ready ? "is-ready" : ""}`}
        />
      ) : null}
    </div>
  );
}
