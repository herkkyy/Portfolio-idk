"use client";

import { useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isMobile, prefersReducedMotion } from "@/engine/env";
import { usePage } from "@/engine/next";
import { prefixPath, SITE_META } from "@/data/site";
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
          start: "top 86%",
          end: "top 22%",
          scrub: 0.45,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        wordA,
        { xPercent: -46, opacity: 0.35 },
        { xPercent: 0, opacity: 1, duration: 0.7, ease: "power2.out" },
        0
      )
        .fromTo(
          wordB,
          { xPercent: 46, opacity: 0.35 },
          { xPercent: 0, opacity: 1, duration: 0.7, ease: "power2.out" },
          0
        )
        .fromTo(
          cross,
          { scale: 0.35, rotate: -150, opacity: 0.25 },
          {
            scale: 1,
            rotate: 0,
            opacity: 1,
            duration: 0.65,
            ease: "back.out(1.6)",
          },
          0.06
        )
        .fromTo(
          copy,
          { y: 26, opacity: 0.2 },
          { y: 0, opacity: 1, duration: 0.55, ease: "power2.out" },
          0.72
        );

      cleanups.push(() => {
        tl.scrollTrigger?.kill();
        tl.kill();
      });
    }

    if (ribbon) {
      // Full-width serpentine 46px S&B ribbon flowing in from right and winding out left
      const len = ribbon.getTotalLength();
      gsap.set(ribbon, { strokeDasharray: len, strokeDashoffset: len });
      const ribTween = gsap.fromTo(
        ribbon,
        { strokeDashoffset: len },
        {
          strokeDashoffset: -len * 0.25,
          ease: "none",
          scrollTrigger: {
            trigger: sec,
            start: "top 82%",
            end: "bottom 12%",
            scrub: 0.75,
            invalidateOnRefresh: true,
          },
        }
      );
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
      <svg
        className="sb-ribbon sb-ribbon--team"
        viewBox="0 0 1440 940"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          ref={ribbonRef}
          d="M 1540 165 C 1210 70, 1030 410, 760 520 C 510 620, 410 310, 210 470 C 45 600, 120 790, -100 815"
        />
      </svg>

      <div className="split-stage">
        <div
          className="split-words"
          aria-label={`${dict.split.wordA} × ${dict.split.wordB}`}
        >
          <span ref={wordARef} className="split-word split-word--sans">
            {dict.split.wordA}
          </span>
          <span ref={crossRef} className="split-cross" aria-hidden="true">
            ×
          </span>
          <span ref={wordBRef} className="split-word split-word--mono">
            {dict.split.wordB}
          </span>
        </div>

        <div className="team-duo">
          <div ref={copyRef} className="team-duo__intro">
            <h2 className="split-heading">{dict.split.heading}</h2>
            <p className="split-lede">{dict.split.lede}</p>
          </div>

          <div className="team-duo__cards" data-reveal="up">
            <Link
              href={prefixPath(dict.lang, "/record")}
              className="team-portrait-card"
            >
              <div className="team-portrait-card__media">
                <Image
                  src={SITE_META.portrait}
                  alt={SITE_META.name}
                  width={720}
                  height={900}
                  sizes="(max-width: 760px) 92vw, 44vw"
                  className="team-portrait-card__img"
                />
              </div>
              <div className="team-portrait-card__meta">
                <strong>{SITE_META.name}</strong>
                <span>{dict.aboutHome.lead}</span>
              </div>
            </Link>

            <div className="team-facts-card">
              <div className="team-facts-card__top">
                <span className="team-facts-card__kicker">
                  {dict.principlesHeading}
                </span>
                <p className="team-facts-card__body">{dict.aboutHome.body}</p>
              </div>

              <div className="team-facts-grid">
                {dict.aboutHome.facts.map((f) => (
                  <div key={f.label} className="team-fact-cell">
                    <strong>{f.value}</strong>
                    <span>{f.label}</span>
                  </div>
                ))}
              </div>

              <div className="team-facts-links">
                {dict.principles.map((pr) => (
                  <Link
                    key={pr.num}
                    href={pr.href.startsWith("/id/") ? pr.href : prefixPath(dict.lang, pr.href)}
                    className="team-principle-row"
                  >
                    <span className="team-principle-row__num">{pr.num}</span>
                    <span className="team-principle-row__title">{pr.title}</span>
                    <span className="team-principle-row__cta">
                      {pr.proofLabel}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
