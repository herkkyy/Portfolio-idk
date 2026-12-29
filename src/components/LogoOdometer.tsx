"use client";

import { useEffect, useId, useRef, useState } from "react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@/engine/env";
import type { Lang } from "@/data/types";

export function routeBadgeForPath(rawPath: string, lang: Lang): string {
  const path = (rawPath || "/").split("?")[0].split("#")[0];
  const base =
    path === "/id" ? "/" : path.startsWith("/id/") ? path.slice(3) || "/" : path;

  if (base === "/") return lang === "id" ? "Utama" : "Home";
  if (base === "/work") return lang === "id" ? "Karya" : "Work";
  if (base === "/work/obatin") return "ObatIn";
  if (base === "/work/warehouse-track") return "WMS";
  if (base === "/work/pelita-bahagia") return "Pelita";
  if (base === "/work/careercode") return "Pitch";
  if (base === "/motionlab") return "Motion";
  if (base === "/record" || base.startsWith("/record/")) {
    return lang === "id" ? "Jejak" : "Record";
  }
  if (base === "/about" || base === "/about/hobby") return lang === "id" ? "Profil" : "About";
  return "Herky";
}

export function LogoOdometer({
  pathname,
  lang,
}: {
  pathname: string;
  lang: Lang;
}) {
  const rawFilterId = useId();
  const filterId = `odo-blur-${rawFilterId.replace(/:/g, "")}`;
  const blurRef = useRef<SVGFEGaussianBlurElement>(null);
  const colsRef = useRef<HTMLSpanElement>(null);

  const resolvedLabel = routeBadgeForPath(pathname, lang);
  const [pair, setPair] = useState<{
    prev: string;
    next: string;
    seq: number;
    rolling: boolean;
  }>(() => ({
    prev: resolvedLabel,
    next: resolvedLabel,
    seq: 0,
    rolling: false,
  }));

  useEffect(() => {
    const triggerLabel = (nextWord: string) => {
      setPair((cur) => {
        if (cur.next === nextWord) return cur;
        return {
          prev: cur.next,
          next: nextWord,
          seq: cur.seq + 1,
          rolling: true,
        };
      });
    };

    triggerLabel(routeBadgeForPath(pathname, lang));

    const onCover = (e: Event) => {
      const href = (e as CustomEvent<{ href?: string }>).detail?.href;
      if (!href) return;
      const nextLang: Lang =
        href === "/id" || href.startsWith("/id/") ? "id" : "en";
      triggerLabel(routeBadgeForPath(href, nextLang));
    };

    window.addEventListener("rh:route-cover", onCover);
    return () => window.removeEventListener("rh:route-cover", onCover);
  }, [pathname, lang]);

  useEffect(() => {
    if (!pair.rolling || pair.seq === 0) return;
    if (prefersReducedMotion()) {
      const raf = requestAnimationFrame(() =>
        setPair((cur) =>
          cur.seq === pair.seq ? { ...cur, rolling: false } : cur
        )
      );
      return () => cancelAnimationFrame(raf);
    }

    const wrap = colsRef.current;
    const blur = blurRef.current;
    if (!wrap) return;

    const oldEls = wrap.querySelectorAll<HTMLElement>("[data-odo-old]");
    const newEls = wrap.querySelectorAll<HTMLElement>("[data-odo-new]");
    const blurState = { y: 0 };

    const tl = gsap.timeline({
      onComplete: () => {
        if (blur) blur.setAttribute("stdDeviation", "0 0");
        // Drop per-char wrappers once settled so proportional kerning is natural
        setPair((cur) =>
          cur.seq === pair.seq ? { ...cur, rolling: false } : cur
        );
      },
    });

    tl.fromTo(
      oldEls,
      { yPercent: 0, opacity: 1 },
      {
        yPercent: -115,
        opacity: 0,
        duration: 0.42,
        stagger: 0.028,
        ease: "expo.inOut",
      },
      0
    ).fromTo(
      newEls,
      { yPercent: 115, opacity: 0.4 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.48,
        stagger: 0.028,
        ease: "expo.out",
      },
      0.03
    );

    if (blur) {
      tl.to(
        blurState,
        {
          y: 2.8,
          duration: 0.14,
          ease: "power2.out",
          onUpdate: () =>
            blur.setAttribute("stdDeviation", `0 ${blurState.y.toFixed(2)}`),
        },
        0
      ).to(
        blurState,
        {
          y: 0,
          duration: 0.32,
          ease: "power2.out",
          onUpdate: () =>
            blur.setAttribute("stdDeviation", `0 ${blurState.y.toFixed(2)}`),
        },
        0.14
      );
    }

    return () => {
      tl.kill();
    };
  }, [pair.rolling, pair.seq]);

  const maxLen = Math.max(pair.prev.length, pair.next.length);
  const chars = Array.from({ length: maxLen }, (_, i) => ({
    oldCh: pair.prev[i] ?? "",
    newCh: pair.next[i] ?? "",
  }));

  return (
    <span className="logo-odo" aria-hidden="true">
      <svg width="0" height="0" className="logo-odo__defs" aria-hidden="true">
        <defs>
          <filter id={filterId} x="-10%" y="-40%" width="120%" height="180%">
            <feGaussianBlur
              ref={blurRef}
              in="SourceGraphic"
              stdDeviation="0 0"
            />
          </filter>
        </defs>
      </svg>

      <span className="logo-odo__circle">H</span>
      <span
        ref={colsRef}
        key={pair.rolling ? `roll-${pair.seq}` : `settle-${pair.seq}`}
        className="logo-odo__capsule"
        style={
          pair.rolling && !prefersReducedMotion()
            ? { filter: `url(#${filterId})` }
            : undefined
        }
      >
        {!pair.rolling ? (
          <span className="logo-odo__static">{pair.next}</span>
        ) : (
          chars.map((c, idx) => (
            <span
              key={idx}
              className={`logo-odo__slot ${!c.newCh ? "is-collapsing" : ""}`}
            >
              {/* Outgoing glyph is positioned absolutely so incoming glyph dictates natural kerning width */}
              <span className="logo-odo__old" data-odo-old>
                {c.oldCh}
              </span>
              <span className="logo-odo__new" data-odo-new>
                {c.newCh}
              </span>
            </span>
          ))
        )}
      </span>
    </span>
  );
}
