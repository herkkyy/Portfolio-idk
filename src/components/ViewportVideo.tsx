"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { prefersReducedMotion } from "@/engine/env";

export function ViewportVideo({
  video,
  poster,
  alt,
  width = 1600,
  height = 900,
  sizes = "(max-width: 900px) 92vw, 48vw",
  priority = false,
  paused = false,
  resetOnPause = false,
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
  resetOnPause?: boolean;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [armed, setArmed] = useState(false);
  const [readySrc, setReadySrc] = useState<string | null>(null);
  const [inView, setInView] = useState(priority);
  const isPlaying = readySrc === video && !paused && inView;

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = wrapRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: "240px" }
    );
    io.observe(el);

    if (document.documentElement.classList.contains("is-veil-done")) {
      const id = requestAnimationFrame(() => setArmed(true));
      return () => {
        cancelAnimationFrame(id);
        io.disconnect();
      };
    }

    const onVeilDone = () => setArmed(true);
    window.addEventListener("rh:veil-done", onVeilDone, { once: true });
    const fallback = setTimeout(onVeilDone, 2400);

    return () => {
      clearTimeout(fallback);
      window.removeEventListener("rh:veil-done", onVeilDone);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !armed || prefersReducedMotion()) return;
    if (inView && !paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
      if (resetOnPause) {
        try {
          v.currentTime = 0;
        } catch {
          // Ignore seek before metadata ready
        }
      }
    }
  }, [armed, inView, paused, resetOnPause]);

  return (
    <div
      ref={wrapRef}
      className={`vp-video ${isPlaying ? "is-playing" : ""} ${className}`}
    >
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
      {armed && (inView || !paused) ? (
        <video
          ref={videoRef}
          src={video}
          muted
          loop
          playsInline
          preload={paused ? "metadata" : "auto"}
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
