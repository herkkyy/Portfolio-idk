"use client";

import { useEffect, useId, useRef, useState } from "react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@/engine/env";
import type { Lang } from "@/data/types";

function routeBadgeForPath(rawPath: string, lang: Lang): string {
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
  if (base === "/record") return lang === "id" ? "Jejak" : "Record";
  if (base === "/about") return lang === "id" ? "Profil" : "About";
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
  const [pair, setPair] = useState<{ prev: string; next: string; seq: number }>(
    () => ({ prev: resolvedLabel, next: resolvedLabel, seq: 0 })
  );

  useEffect(() => {
    const triggerLabel = (nextWord: string) => {
      setPair((cur) => {
        if (cur.next === nextWord) return cur;
        return { prev: cur.next, next: nextWord, seq: cur.seq + 1 };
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
    if (pair.seq === 0 || prefersReducedMotion()) return;
    const wrap = colsRef.current;
    const blur = blurRef.current;
    if (!wrap) return;

    const tracks = wrap.querySelectorAll<HTMLElement>("[data-odo-track]");
    const blurState = { y: 0 };

    const tl = gsap.timeline({
      onComplete: () => {
        if (blur) blur.setAttribute("stdDeviation", "0 0");
      },
    });

    tl.fromTo(
      tracks,
      { yPercent: 0 },
      {
        yPercent: -50,
        duration: 0.52,
        stagger: 0.032,
        ease: "expo.out",
      },
      0
    );

    if (blur) {
      tl.to(
        blurState,
        {
          y: 3.4,
          duration: 0.16,
          ease: "power2.out",
          onUpdate: () =>
            blur.setAttribute("stdDeviation", `0 ${blurState.y.toFixed(2)}`),
        },
        0
      ).to(
        blurState,
        {
          y: 0,
          duration: 0.34,
          ease: "power2.out",
          onUpdate: () =>
            blur.setAttribute("stdDeviation", `0 ${blurState.y.toFixed(2)}`),
        },
        0.16
      );
    }

    return () => {
      tl.kill();
    };
  }, [pair]);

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
        key={pair.seq}
        className="logo-odo__capsule"
        style={
          pair.seq > 0 && !prefersReducedMotion()
            ? { filter: `url(#${filterId})` }
            : undefined
        }
      >
        {pair.seq === 0 ? (
          <span className="logo-odo__static">{pair.next}</span>
        ) : (
          chars.map((c, idx) => (
            <span
              key={idx}
              className={`logo-odo__slot ${!c.newCh ? "is-collapsing" : ""}`}
            >
              <span className="logo-odo__track" data-odo-track>
                <span className="logo-odo__ch">{c.oldCh || "\u00A0"}</span>
                <span className="logo-odo__ch">{c.newCh || "\u00A0"}</span>
              </span>
            </span>
          ))
        )}
      </span>
    </span>
  );
}
