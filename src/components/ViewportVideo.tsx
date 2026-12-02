"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { prefersReducedMotion } from "@/engine/env";

const blobCache = new Map<string, Promise<string>>();

export function getCachedVideoSrc(src: string): Promise<string> {
  let pending = blobCache.get(src);
  if (!pending) {
    pending = fetch(src)
      .then((res) => {
        if (!res.ok) throw new Error("video fetch failed");
        return res.blob();
      })
      .then((blob) => URL.createObjectURL(blob))
      .catch(() => src);
    blobCache.set(src, pending);
  }
  return pending;
}

export function ViewportVideo({
  video,
  poster,
  alt,
  width = 1600,
  height = 900,
  sizes = "(max-width: 900px) 92vw, 48vw",
  priority = false,
  paused = false,
  className = "",
}: {
  video: string;
  poster: string;
  alt: string;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  paused?: boolean;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [blobSrc, setBlobSrc] = useState<string | null>(null);
  const [readySrc, setReadySrc] = useState<string | null>(null);
  const [inView, setInView] = useState(priority);
  const ready = readySrc === video;

  useEffect(() => {
    let cancelled = false;
    if (prefersReducedMotion()) return;

    const el = wrapRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: "220px" }
    );
    io.observe(el);

    getCachedVideoSrc(video).then((resolved) => {
      if (!cancelled) setBlobSrc(resolved);
    });

    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [video]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !blobSrc || prefersReducedMotion()) return;
    if (inView && !paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [blobSrc, inView, paused]);

  return (
    <div ref={wrapRef} className={`vp-video ${ready ? "is-playing" : ""} ${className}`}>
      <Image
        src={poster}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        className="vp-video__poster"
        data-critical={priority ? "" : undefined}
      />
      {blobSrc ? (
        <video
          ref={videoRef}
          src={blobSrc}
          muted
          loop
          playsInline
          preload="auto"
          width={width}
          height={height}
          aria-hidden="true"
          onPlaying={() => setReadySrc(video)}
          className="vp-video__el"
        />
      ) : null}
    </div>
  );
}
