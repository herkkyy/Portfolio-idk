"use client";

import { useCallback, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isMobile, prefersReducedMotion } from "@/engine/env";
import { usePage } from "@/engine/next";
import type { SiteDictionary } from "@/data/types";

gsap.registerPlugin(ScrollTrigger);

export function KineticSplitBand({ dict }: { dict: SiteDictionary }) {
  const secRef = useRef<HTMLElement>(null);
  const wordARef = useRef<HTMLSpanElement>(null);
  const wordBRef = useRef<HTMLSpanElement>(null);
  const crossRef = useRef<HTMLSpanElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const ribbonRef = useRef<SVGPathElement>(null);

  const setup = useCallback(() => {
    const sec = secRef.current;
    const wordA = wordARef.current;
    const wordB = wordBRef.current;
    const cross = crossRef.current;
    const copy = copyRef.current;
    const ribbon = ribbonRef.current;
    if (!sec || !wordA || !wordB || !cross || !copy) return;

    if (prefersReducedMotion()) {
      return;
    }

    const cleanups: (() => void)[] = [];

    if (!isMobile()) {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sec,
          start: "top top",
          end: "+=105%",
          pin: true,
          scrub: 0.4,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        wordA,
        { xPercent: -108, autoAlpha: 0.15 },
        { xPercent: 0, autoAlpha: 1, duration: 0.65, ease: "power2.out" },
        0
      )
        .fromTo(
          wordB,
          { xPercent: 108, autoAlpha: 0.15 },
          { xPercent: 0, autoAlpha: 1, duration: 0.65, ease: "power2.out" },
          0
        )
        .fromTo(
          cross,
          { scale: 0, rotate: -180, autoAlpha: 0 },
          { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.55, ease: "back.out(1.6)" },
          0.12
        )
        .fromTo(
          copy,
          { y: 34, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.42, ease: "power2.out" },
          0.48
        );

      cleanups.push(() => {
        tl.scrollTrigger?.kill();
        tl.kill();
      });
    }

    if (ribbon) {
      const len = ribbon.getTotalLength();
      gsap.set(ribbon, { strokeDasharray: len, strokeDashoffset: len });
      const ribTween = gsap.to(ribbon, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ribbon,
          start: "top 88%",
          end: "bottom 35%",
          scrub: 0.8,
        },
      });
      cleanups.push(() => {
        ribTween.scrollTrigger?.kill();
        ribTween.kill();
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  usePage(setup);

  return (
    <section ref={secRef} className="split-section">
      <div className="split-stage">
        <div className="split-words" aria-label={`${dict.split.wordA} × ${dict.split.wordB}`}>
          <span ref={wordARef} className="split-word">
            {dict.split.wordA}
          </span>
          <span ref={crossRef} className="split-cross" aria-hidden="true">
            ×
          </span>
          <span ref={wordBRef} className="split-word">
            {dict.split.wordB}
          </span>
        </div>

        <div ref={copyRef} className="split-copy">
          <h2 className="split-heading">{dict.split.heading}</h2>
          <p className="split-lede">{dict.split.lede}</p>
        </div>

        <svg
          className="split-ribbon"
          viewBox="0 0 680 120"
          fill="none"
          aria-hidden="true"
        >
          <path
            ref={ribbonRef}
            d="M 24 14 C 195 14, 240 98, 352 68 C 446 42, 490 16, 656 106"
            stroke="#2541ff"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </section>
  );
}
