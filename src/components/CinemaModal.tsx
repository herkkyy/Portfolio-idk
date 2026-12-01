"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { getDictionary } from "@/data/site";
import { useUi } from "@/context/UiContext";
import type { Lang } from "@/data/types";

export function CinemaModal() {
  const { activeReel, openReel, closeReel, activeSlide, closeSlide } = useUi();
  const pathname = usePathname() || "/";
  const lang: Lang =
    pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en";
  const dict = getDictionary(lang);

  const videoRef = useRef<HTMLVideoElement>(null);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [idle, setIdle] = useState(false);

  const reel = activeReel ? activeReel.reels[activeReel.index] : null;

  const wakeChrome = useCallback(() => {
    setIdle(false);
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setIdle(true), 2400);
  }, []);

  useEffect(() => {
    if (!reel) return;
    setPlaying(true);
    setProgress(0);
    setMuted(!reel.audio);
    wakeChrome();
    return () => {
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, [reel, wakeChrome]);

  useEffect(() => {
    if (!activeReel) return;
    const onKey = (e: KeyboardEvent) => {
      wakeChrome();
      if (e.key === " ") {
        e.preventDefault();
        const v = videoRef.current;
        if (!v) return;
        if (v.paused) {
          v.play().catch(() => {});
          setPlaying(true);
        } else {
          v.pause();
          setPlaying(false);
        }
      } else if (e.key === "ArrowRight") {
        openReel(
          activeReel.reels,
          (activeReel.index + 1) % activeReel.reels.length
        );
      } else if (e.key === "ArrowLeft") {
        openReel(
          activeReel.reels,
          (activeReel.index - 1 + activeReel.reels.length) %
            activeReel.reels.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeReel, openReel, wakeChrome]);

  return (
    <>
      {/* MotionLab Single-Stream Cinema Lightbox (WithIdleFade) */}
      <Dialog.Root open={!!reel} onOpenChange={(o) => !o && closeReel()}>
        <Dialog.Portal>
          <Dialog.Overlay className="cinema-backdrop" />
          <Dialog.Content
            className={`cinema-dialog ${idle && playing ? "is-idle" : ""}`}
            onPointerMove={wakeChrome}
            onFocus={wakeChrome}
            aria-describedby={undefined}
          >
            {reel && activeReel ? (
              <>
                <Dialog.Title className="sr-only">{reel.title}</Dialog.Title>

                <div className="cinema-top">
                  <div className="cinema-meta">
                    <span className="cinema-meta__badge">
                      {reel.aspect} · {reel.duration} · {reel.audioLabel}
                    </span>
                    <strong className="cinema-meta__title">{reel.title}</strong>
                  </div>

                  <div className="cinema-top__actions">
                    {reel.reelUrl ? (
                      <a
                        href={reel.reelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cinema-btn"
                      >
                        {dict.motionlab.igLinkLabel}
                      </a>
                    ) : null}
                    <button
                      type="button"
                      className="cinema-btn"
                      onClick={closeReel}
                    >
                      {dict.nav.close} (ESC)
                    </button>
                  </div>
                </div>

                <div
                  className={`cinema-stage ${
                    reel.aspect === "9:16" ? "is-vertical" : "is-wide"
                  }`}
                >
                  <video
                    key={reel.id}
                    ref={videoRef}
                    src={reel.video}
                    poster={reel.poster}
                    autoPlay
                    playsInline
                    loop
                    muted={muted || !reel.audio}
                    className="cinema-video"
                    onTimeUpdate={(e) => {
                      const v = e.currentTarget;
                      if (v.duration > 0) {
                        setProgress((v.currentTime / v.duration) * 100);
                      }
                    }}
                    onClick={() => {
                      const v = videoRef.current;
                      if (!v) return;
                      if (v.paused) {
                        v.play().catch(() => {});
                        setPlaying(true);
                      } else {
                        v.pause();
                        setPlaying(false);
                      }
                    }}
                  />
                </div>

                <div className="cinema-bottom">
                  <div className="cinema-controls">
                    <button
                      type="button"
                      className="cinema-btn"
                      onClick={() => {
                        const v = videoRef.current;
                        if (!v) return;
                        if (v.paused) {
                          v.play().catch(() => {});
                          setPlaying(true);
                        } else {
                          v.pause();
                          setPlaying(false);
                        }
                      }}
                    >
                      {playing ? "Pause" : "Play"}
                    </button>

                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={0.2}
                      value={progress}
                      aria-label="Seek timeline"
                      className="cinema-scrubber"
                      onChange={(e) => {
                        const v = videoRef.current;
                        const pct = Number(e.target.value);
                        setProgress(pct);
                        if (v && v.duration > 0) {
                          v.currentTime = (pct / 100) * v.duration;
                        }
                      }}
                    />

                    {reel.audio ? (
                      <button
                        type="button"
                        className="cinema-btn"
                        onClick={() => setMuted((m) => !m)}
                      >
                        {muted ? "Unmute" : "Mute"}
                      </button>
                    ) : (
                      <span className="cinema-silent">
                        {dict.motionlab.silentTag}
                      </span>
                    )}
                  </div>

                  <div className="cinema-rail" role="tablist" aria-label="MotionLab reels">
                    {activeReel.reels.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeReel.index}
                        className={`cinema-rail__item ${
                          idx === activeReel.index ? "is-current" : ""
                        }`}
                        onClick={() => openReel(activeReel.reels, idx)}
                      >
                        <span>0{idx + 1}</span>
                        <span>{item.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* CareerCode Original Slide Frame Zoom */}
      <Dialog.Root open={!!activeSlide} onOpenChange={(o) => !o && closeSlide()}>
        <Dialog.Portal>
          <Dialog.Overlay className="cinema-backdrop" />
          <Dialog.Content className="slide-dialog" aria-describedby={undefined}>
            {activeSlide ? (
              <>
                <div className="slide-dialog__head">
                  <div>
                    <Dialog.Title className="slide-dialog__title">
                      {activeSlide.title}
                    </Dialog.Title>
                    <p className="slide-dialog__cap">{activeSlide.caption}</p>
                  </div>
                  <button
                    type="button"
                    className="cinema-btn"
                    onClick={closeSlide}
                  >
                    {dict.nav.close}
                  </button>
                </div>
                <div className="slide-dialog__frame">
                  <Image
                    src={activeSlide.src}
                    alt={activeSlide.title}
                    width={1280}
                    height={720}
                    sizes="92vw"
                    className="slide-dialog__img"
                  />
                </div>
              </>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
