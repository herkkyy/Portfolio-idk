"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ViewportVideo } from "@/components/ViewportVideo";
import { isTouch, prefersReducedMotion } from "@/engine/env";
import { usePage } from "@/engine/next";
import { onScroll } from "@/engine/scroll";
import { prefixPath } from "@/data/site";
import type { SiteDictionary } from "@/data/types";

gsap.registerPlugin(ScrollTrigger);

export function SelectedWorkBand({ dict }: { dict: SiteDictionary }) {
  const brushRef = useRef<SVGPathElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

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

  // Brush-stroke SVG draw behind heading (sbwebdesign.ch wt())
  const setupBrush = useCallback(() => {
    const brush = brushRef.current;
    if (!brush || prefersReducedMotion()) return;
    const len = brush.getTotalLength();
    gsap.set(brush, { strokeDasharray: len, strokeDashoffset: len });
    const tween = gsap.to(brush, {
      strokeDashoffset: 0,
      duration: 1.35,
      ease: "power2.inOut",
      scrollTrigger: {
        trigger: brush,
        start: "top 86%",
        once: true,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  usePage(setupBrush);

  // Velocity-tilted floating preview window (sbwebdesign.ch _t())
  useEffect(() => {
    const el = previewRef.current;
    if (!el || isTouch() || prefersReducedMotion()) return;

    const xTo = gsap.quickTo(el, "left", { duration: 0.42, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "top", { duration: 0.42, ease: "power3.out" });
    const rotTo = gsap.quickTo(el, "rotation", {
      duration: 0.5,
      ease: "power3.out",
    });

    let prevX = -1;
    let settleTimer: ReturnType<typeof setTimeout> | null = null;

    const onMove = (e: PointerEvent) => {
      const lx = e.clientX;
      const ly = e.clientY;
      const clampedX = Math.min(Math.max(lx, 210), window.innerWidth - 210);
      const aboveY = ly < 280 ? ly + 150 : ly - 145;
      xTo(clampedX);
      yTo(aboveY);

      if (prevX >= 0) {
        const dx = lx - prevX;
        const tilt = Math.max(-7.5, Math.min(7.5, dx * 0.28));
        rotTo(tilt);
        if (settleTimer) clearTimeout(settleTimer);
        settleTimer = setTimeout(() => rotTo(0), 110);
      }
      prevX = lx;

      const row = (e.target as HTMLElement | null)?.closest?.<HTMLElement>(
        "[data-work-idx]"
      );
      if (row) {
        const idx = Number(row.dataset.workIdx);
        setHoveredIdx((prev) => (prev === idx ? prev : idx));
      } else {
        setHoveredIdx((prev) => (prev === null ? prev : null));
      }
    };

    const offScroll = onScroll(() => {
      setHoveredIdx(null);
    });

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      if (settleTimer) clearTimeout(settleTimer);
      window.removeEventListener("pointermove", onMove);
      offScroll();
    };
  }, []);

  const activeItem = hoveredIdx !== null ? items[hoveredIdx] : null;

  return (
    <section id="work" className="band work-band">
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
              stroke="rgba(37, 65, 255, 0.26)"
              strokeWidth="15"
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

      <div className="work-clean-list" onPointerLeave={() => setHoveredIdx(null)}>
        {items.map((item, idx) => (
          <Link
            key={item.href}
            href={item.href}
            className="work-clean-row"
            data-reveal="up"
            data-work-idx={idx}
          >
            <span className="work-clean-row__idx">{item.index}</span>

            <div className="work-clean-row__mobile">
              <Image
                src={item.poster}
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

      <div
        ref={previewRef}
        className={`work-preview ${activeItem ? "is-visible" : ""}`}
        aria-hidden="true"
      >
        {activeItem ? (
          <>
            <div className="work-preview__media">
              {activeItem.video ? (
                <ViewportVideo
                  key={activeItem.video}
                  video={activeItem.video}
                  poster={activeItem.poster}
                  alt={activeItem.title}
                  width={760}
                  height={428}
                  sizes="380px"
                  priority
                />
              ) : (
                <Image
                  src={activeItem.poster}
                  alt={activeItem.title}
                  width={760}
                  height={428}
                  sizes="380px"
                  className="work-preview__img"
                />
              )}
            </div>
            <span className="work-preview__cap">{activeItem.caption}</span>
          </>
        ) : null}
      </div>
    </section>
  );
}
