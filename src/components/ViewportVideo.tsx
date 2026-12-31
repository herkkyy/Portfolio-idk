"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useUi } from "@/context/UiContext";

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
  video?: string;
  poster: string;
  alt: string;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  paused?: boolean;
  className?: string;
}) {
  const { cmdkOpen, activeReel, activeSlide } = useUi();
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const blocked = cmdkOpen || !!activeReel || !!activeSlide;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !video) return;

    const html = document.documentElement;
    const menu = document.getElementById("mobile-menu-overlay");
    const reduced = matchMedia("(prefers-reduced-motion: reduce), (prefers-reduced-data: reduce)");
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
    let onScreen = false;
    const sync = () => {
      setVisible(onScreen && !document.hidden && !reduced.matches && !connection?.saveData &&
        html.classList.contains("is-veil-done") && !html.dataset.veilNav && !menu?.matches(":not([hidden])"));
    };
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.intersectionRatio >= 0.1;
      sync();
    }, { threshold: 0.1 });
    observer.observe(el);
    const overlays = new MutationObserver(sync);
    overlays.observe(html, { attributeFilter: ["data-veil-nav"] });
    if (menu) overlays.observe(menu, { attributeFilter: ["hidden"] });

    document.addEventListener("visibilitychange", sync);
    window.addEventListener("rh:veil-done", sync);
    reduced.addEventListener("change", sync);
    connection?.addEventListener?.("change", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("rh:veil-done", sync);
      reduced.removeEventListener("change", sync);
      connection?.removeEventListener?.("change", sync);
      overlays.disconnect();
      observer.disconnect();
    };
  }, [video]);

  const playing = !!video && visible && !blocked && !paused;
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !playing) return;
    el.muted = true;
    el.play().catch(() => el.removeAttribute("data-playing"));
    return () => el.pause();
  }, [playing, video]);

  return (
    <div ref={wrapRef} className={`vp-video ${className}`}>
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
      {video && visible && !blocked ? (
        <video
          key={video}
          ref={videoRef}
          src={video}
          muted
          loop
          playsInline
          preload="none"
          width={width}
          height={height}
          aria-hidden="true"
          onPlaying={(event) => event.currentTarget.setAttribute("data-playing", "")}
          onError={(event) => event.currentTarget.removeAttribute("data-playing")}
          className="vp-video__el"
        />
      ) : null}
    </div>
  );
}
