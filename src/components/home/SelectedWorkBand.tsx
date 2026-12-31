"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isTouch, prefersReducedMotion } from "@/engine/env";
import { usePage } from "@/engine/next";
import { useScrollPreview } from "@/components/useScrollPreview";
import { ViewportVideo } from "@/components/ViewportVideo";
import { prefixPath } from "@/data/site";
import type { SiteDictionary } from "@/data/types";

gsap.registerPlugin(ScrollTrigger);

export function SelectedWorkBand({ dict }: { dict: SiteDictionary }) {
  const brushRef = useRef<SVGPathElement>(null);
  const ribbonRef = useRef<SVGPathElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const mobileIndex = useScrollPreview(listRef, ".work-clean-row__mobile", "(max-width: 900px)");
  const videoRefs = useRef<Record<number, HTMLVideoElement | null>>({});
  const hoveredIdxRef = useRef<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [readyVideos, setReadyVideos] = useState<Record<number, boolean>>({});
  const [poolArmed, setPoolArmed] = useState(false);

  const items = useMemo(
    () => [
      ...dict.projects.map((p) => ({
        index: p.index,
        title: p.title,
        line: p.cardLine,
        tags: p.cardTags,
        year: p.yearShort,
        href: prefixPath(dict.lang, `/work/${p.slug}`),
        poster: p.poster,
        video: p.video,
        caption: p.mediaLabel,
      })),
      {
        index: "04",
        title: dict.pitch.title,
        line: dict.pitch.cardLine,
        tags: dict.pitch.cardTags,
        year: dict.pitch.yearShort,
        href: prefixPath(dict.lang, "/work/careercode"),
        poster: dict.pitch.slides[0].src,
        video: undefined as string | undefined,
        caption: dict.pitch.badge,
      },
    ],
    [dict.lang, dict.pitch, dict.projects]
  );

  // Play the hovered row's pre-mounted video immediately and pause others
  useEffect(() => {
    items.forEach((_, idx) => {
      const v = videoRefs.current[idx];
      if (!v) return;
      if (hoveredIdx === idx && mobileIndex === null) {
        v.play().catch(() => {});
      } else if (!v.paused) {
        v.pause();
      }
    });
  }, [hoveredIdx, items, poolArmed, mobileIndex]);

  const setupBrush = useCallback(() => {
    const cleanups: (() => void)[] = [];
    const brush = brushRef.current;
    if (brush && !prefersReducedMotion()) {
      const len = brush.getTotalLength();
      gsap.set(brush, { strokeDasharray: len, strokeDashoffset: len });
      const tween = gsap.to(brush, {
        strokeDashoffset: 0,
        duration: 1.25,
        ease: "power2.inOut",
        scrollTrigger: {
          trigger: brush,
          start: "top 86%",
          once: true,
        },
      });
      cleanups.push(() => {
        tween.scrollTrigger?.kill();
        tween.kill();
      });
    }

    const rib = ribbonRef.current;
    if (rib && !prefersReducedMotion()) {
      const rLen = rib.getTotalLength();
      gsap.set(rib, { strokeDasharray: rLen, strokeDashoffset: rLen });
      const rTw = gsap.fromTo(
        rib,
        { strokeDashoffset: rLen },
        {
          strokeDashoffset: -rLen,
          ease: "none",
          scrollTrigger: {
            trigger: rib.closest("section") || rib,
            start: "top 78%",
            end: "bottom 12%",
            scrub: 0.75,
            invalidateOnRefresh: true,
          },
        }
      );
      cleanups.push(() => {
        rTw.scrollTrigger?.kill();
        rTw.kill();
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  usePage(setupBrush);

  // Global pointer + scroll hit-test (sbwebdesign.ch _t()) so preview snaps & shows without mouse wiggle
  useEffect(() => {
    const el = previewRef.current;
    const list = listRef.current;
    if (!el || !list || isTouch() || prefersReducedMotion()) return;

    const BASE_ROT = -4;
    gsap.set(el, {
      xPercent: -50,
      yPercent: -50,
      rotation: BASE_ROT,
      scale: 0.72,
      autoAlpha: 0,
    });

    const xTo = gsap.quickTo(el, "x", { duration: 0.38, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.38, ease: "power3.out" });
    const rotTo = gsap.quickTo(el, "rotation", {
      duration: 0.52,
      ease: "power3.out",
    });

    let ptrX = -1;
    let ptrY = -1;
    let prevX = -1;
    let nearList = false;
    let settleTimer: ReturnType<typeof setTimeout> | null = null;

    const computeCoords = (cx: number, cy: number) => {
      const clampedX = Math.min(Math.max(cx + 150, 210), window.innerWidth - 210);
      const clampedY = Math.min(
        Math.max(cy - 18, 130),
        window.innerHeight - 130
      );
      return { x: clampedX, y: clampedY };
    };

    const setActiveRow = (nextIdx: number | null, cx: number, cy: number) => {
      const wasNull = hoveredIdxRef.current === null;
      if (nextIdx !== hoveredIdxRef.current) {
        hoveredIdxRef.current = nextIdx;
        setHoveredIdx(nextIdx);

        if (nextIdx !== null) {
          if (wasNull && cx >= 0) {
            const { x, y } = computeCoords(cx, cy);
            gsap.set(el, { x, y });
          }
          gsap.to(el, {
            scale: 1,
            autoAlpha: 1,
            duration: 0.32,
            ease: "expo.out",
            overwrite: "auto",
          });
        } else {
          gsap.to(el, {
            scale: 0.72,
            autoAlpha: 0,
            duration: 0.22,
            ease: "power2.in",
            overwrite: "auto",
          });
        }
      }
    };

    const syncAtPointer = (target?: Element) => {
      if (!nearList || ptrX < 0 || ptrY < 0) return;
      const hit = target ?? document.elementFromPoint(ptrX, ptrY);
      const row = hit?.closest<HTMLElement>("[data-work-idx]");
      if (row && hoveredIdxRef.current !== null) {
        const { x, y } = computeCoords(ptrX, ptrY);
        xTo(x);
        yTo(y);
      }
      setActiveRow(row ? Number(row.dataset.workIdx) : null, ptrX, ptrY);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      ptrX = e.clientX;
      ptrY = e.clientY;
      if (!nearList) return;
      syncAtPointer(e.target instanceof Element ? e.target : undefined);

      if (prevX >= 0 && hoveredIdxRef.current !== null) {
        const dx = ptrX - prevX;
        const tilt = BASE_ROT + Math.max(-9, Math.min(9, dx * 0.36));
        rotTo(tilt);
        if (settleTimer) clearTimeout(settleTimer);
        settleTimer = setTimeout(() => rotTo(BASE_ROT), 120);
      }
      prevX = ptrX;
    };

    const onScrollNative = () => {
      if (ptrX >= 0) syncAtPointer();
    };

    const onDocLeave = () => {
      ptrX = -1;
      ptrY = -1;
      setActiveRow(null, -1, -1);
    };

    const observer = new IntersectionObserver(([entry]) => {
      nearList = entry.isIntersecting;
      if (nearList) {
        setPoolArmed(true);
        syncAtPointer();
      } else {
        prevX = -1;
        setActiveRow(null, -1, -1);
      }
    }, { rootMargin: "460px 0px" });
    observer.observe(list);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScrollNative, { passive: true });
    document.documentElement.addEventListener("pointerleave", onDocLeave);
    return () => {
      observer.disconnect();
      if (settleTimer) clearTimeout(settleTimer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScrollNative);
      document.documentElement.removeEventListener("pointerleave", onDocLeave);
    };
  }, []);

  const activeItem = hoveredIdx !== null ? items[hoveredIdx] : null;

  return (
    <section id="work" className="band work-band" data-ghost-scope="work-home">
      <div className="band-head work-band__head">
        <div className="work-title-wrap">
          <svg
            className="work-brush"
            viewBox="0 0 340 48"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              ref={brushRef}
              d="M 8 34 C 86 16, 214 14, 332 28 C 246 39, 118 41, 24 38"
              stroke="rgba(255, 91, 46, 0.34)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <h2 className="band-title" data-split="lines">
            {dict.workHeading}
          </h2>
        </div>
        <p className="band-meta">{dict.workMeta}</p>
      </div>

      <div
        ref={listRef}
        className="work-clean-list"
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") {
            hoveredIdxRef.current = null;
            setHoveredIdx(null);
            if (previewRef.current) {
              gsap.to(previewRef.current, {
                scale: 0.72,
                autoAlpha: 0,
                duration: 0.22,
                ease: "power2.in",
                overwrite: "auto",
              });
            }
          }
        }}
      >
        {items.map((item, idx) => (
          <Link
            key={item.href}
            href={item.href}
            className={`work-clean-row ${hoveredIdx === idx ? "is-active" : ""}`}
            data-reveal="up"
            data-work-idx={idx}
            onPointerEnter={(e) => {
              if (e.pointerType === "touch") return;
              const el = previewRef.current;
              if (el) {
                const clampedX = Math.min(
                  Math.max(e.clientX + 150, 210),
                  window.innerWidth - 210
                );
                const clampedY = Math.min(
                  Math.max(e.clientY - 18, 130),
                  window.innerHeight - 130
                );
                if (hoveredIdxRef.current === null) {
                  gsap.set(el, { x: clampedX, y: clampedY });
                }
                gsap.to(el, {
                  scale: 1,
                  autoAlpha: 1,
                  duration: 0.32,
                  ease: "expo.out",
                  overwrite: "auto",
                });
              }
              hoveredIdxRef.current = idx;
              setHoveredIdx(idx);
            }}
          >
            <span className="work-clean-row__idx">{item.index}</span>

            <div className="work-clean-row__mobile">
              <ViewportVideo
                video={mobileIndex === idx ? item.video : undefined}
                poster={item.poster}
                alt={item.title}
                width={800}
                height={450}
                sizes="(max-width: 900px) 92vw, 360px"
                className="work-clean-row__thumb"
              />
            </div>

            <div className="work-clean-row__main">
              <h3 className="work-clean-row__title">{item.title}</h3>
              <p className="work-clean-row__line">{item.line}</p>
            </div>

            <div className="work-clean-row__tags">
              {item.tags.map((t) => (
                <span key={t} className="work-tag">
                  {t}
                </span>
              ))}
            </div>

            <span className="work-clean-row__year">{item.year}</span>
          </Link>
        ))}
      </div>

      <div className="work-band__foot" data-reveal="up">
        <Link
          href={prefixPath(dict.lang, "/work")}
          className="btn-fill"
          data-fill
        >
          <span className="btn-fill__bg" aria-hidden="true" />
          <span>{dict.workView.allWorkCta}</span>
        </Link>

        <Link
          href={prefixPath(dict.lang, "/motionlab")}
          className="btn-fill btn-fill--ghost"
          data-fill
        >
          <span className="btn-fill__bg" aria-hidden="true" />
          <span>{dict.nav.motionlab} (04)</span>
        </Link>
      </div>

      <svg
        className="sb-ribbon sb-ribbon--work"
        viewBox="0 0 1440 210"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          ref={ribbonRef}
          d="M -100 158 C 210 56, 470 206, 760 112 C 1030 24, 1240 168, 1540 52"
        />
      </svg>

      <div
        ref={previewRef}
        className={`work-preview ${hoveredIdx !== null ? "is-visible" : ""}`}
        aria-hidden="true"
      >
        <div className="work-preview__media">
          {items.map((it, idx) => {
            const isCur = hoveredIdx === idx;
            const vidReady = !!readyVideos[idx];
            return (
              <div
                key={it.href}
                className={`work-preview__layer ${
                  isCur ? "is-current" : ""
                }`}
              >
                <Image
                  src={it.poster}
                  alt=""
                  width={760}
                  height={428}
                  sizes="360px"
                  loading="eager"
                  className="work-preview__img"
                />
                {poolArmed && it.video ? (
                  <video
                    ref={(node) => {
                      videoRefs.current[idx] = node;
                    }}
                    src={it.video}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    width={760}
                    height={428}
                    onLoadedData={() =>
                      setReadyVideos((prev) =>
                        prev[idx] ? prev : { ...prev, [idx]: true }
                      )
                    }
                    onPlaying={() =>
                      setReadyVideos((prev) =>
                        prev[idx] ? prev : { ...prev, [idx]: true }
                      )
                    }
                    className={`work-preview__vid ${
                      vidReady ? "is-ready" : ""
                    }`}
                  />
                ) : null}
              </div>
            );
          })}
        </div>
        <span className="work-preview__cap">
          {activeItem ? activeItem.caption : "\u00A0"}
        </span>
      </div>
    </section>
  );
}
