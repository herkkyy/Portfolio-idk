"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FluidWordmark } from "@/components/FluidWordmark";
import { useUi } from "@/context/UiContext";
import { prefersReducedMotion } from "@/engine/env";
import { usePage } from "@/engine/next";
import { prefixPath, SITE_META } from "@/data/site";
import type { SiteDictionary } from "@/data/types";

gsap.registerPlugin(ScrollTrigger);

export function HeroBand({ dict }: { dict: SiteDictionary }) {
  const { setCmdkOpen } = useUi();
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const sizeBadgeRef = useRef<HTMLSpanElement>(null);
  const cursorARef = useRef<HTMLDivElement>(null);
  const cursorBRef = useRef<HTMLDivElement>(null);
  const sayARef = useRef<HTMLSpanElement>(null);
  const sayBRef = useRef<HTMLSpanElement>(null);
  const underlineRef = useRef<SVGPathElement>(null);
  const swatchRef = useRef<HTMLSpanElement>(null);

  const [interactiveReady, setInteractiveReady] = useState(() =>
    typeof window !== "undefined" ? prefersReducedMotion() : false
  );
  const [activeSwatch, setActiveSwatch] = useState<
    "ink" | "cobalt" | "vermilion"
  >("vermilion");

  const updateSizeReadout = useCallback((scaleVal: number) => {
    const badge = sizeBadgeRef.current;
    const box = boxRef.current;
    if (!badge) return;
    const basePx = box ? Math.round((box.offsetHeight || 152) * 0.82) : 140;
    const livePx = Math.max(48, Math.round(basePx * scaleVal));
    badge.textContent = `Mona Sans · ${livePx} px`;
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    const box = boxRef.current;
    const curA = cursorARef.current;
    const curB = cursorBRef.current;
    const sayA = sayARef.current;
    const sayB = sayBRef.current;
    const uPath = underlineRef.current;
    if (!frame || !box || !uPath) return;

    const uLen = uPath.getTotalLength();

    if (prefersReducedMotion()) {
      gsap.set(box, { scale: 1 });
      gsap.set(uPath, { strokeDasharray: uLen, strokeDashoffset: 0 });
      updateSizeReadout(1);
      return;
    }

    const scaleProxy = { s: 0.56 };
    gsap.set(box, { scale: scaleProxy.s, transformOrigin: "50% 50%" });
    gsap.set(uPath, { strokeDasharray: uLen, strokeDashoffset: uLen });
    updateSizeReadout(scaleProxy.s);

    if (curA && curB) {
      gsap.set(curA, {
        xPercent: 0,
        yPercent: 0,
        left: "16%",
        top: "74%",
        autoAlpha: 0,
      });
      gsap.set(curB, {
        xPercent: 0,
        yPercent: 0,
        left: "82%",
        top: "24%",
        autoAlpha: 0,
      });
    }

    let played = false;
    let buildTl: gsap.core.Timeline | null = null;

    const runLiveBuild = () => {
      if (played) return;
      played = true;

      buildTl = gsap.timeline({
        onComplete: () => {
          setInteractiveReady(true);
        },
      });

      if (curA && sayA) {
        sayA.textContent = dict.hero.ghostSayType;
        buildTl
          .to(curA, { autoAlpha: 1, duration: 0.22, ease: "power2.out" }, 0)
          .to(
            curA,
            {
              left: "76%",
              top: "68%",
              duration: 0.48,
              ease: "power3.inOut",
            },
            0.06
          );
      }

      buildTl.to(
        scaleProxy,
        {
          s: 1,
          duration: 1.05,
          ease: "expo.out",
          onUpdate: () => {
            gsap.set(box, { scale: scaleProxy.s });
            updateSizeReadout(scaleProxy.s);
          },
        },
        0.38
      );

      if (curA) {
        buildTl.to(
          curA,
          {
            left: "86%",
            top: "78%",
            duration: 1.05,
            ease: "expo.out",
          },
          0.38
        );
      }

      if (curB && sayB) {
        sayB.textContent = dict.hero.ghostSayColor;
        buildTl
          .to(curB, { autoAlpha: 1, duration: 0.22, ease: "power2.out" }, 0.62)
          .to(
            curB,
            {
              left: "79%",
              top: "14%",
              duration: 0.42,
              ease: "power2.inOut",
              onComplete: () => {
                swatchRef.current?.classList.add("is-pulsed");
              },
            },
            0.68
          )
          .to(
            curB,
            {
              left: "48%",
              top: "89%",
              duration: 0.46,
              ease: "power2.inOut",
            },
            1.12
          );
      }

      buildTl.to(
        uPath,
        {
          strokeDashoffset: 0,
          duration: 0.72,
          ease: "power2.inOut",
        },
        1.48
      );

      if (curA && sayA) {
        buildTl
          .add(() => {
            sayA.textContent = dict.hero.ghostSayDrag;
          }, 1.55)
          .to(
            curA,
            {
              left: "88%",
              top: "22%",
              autoAlpha: 0,
              duration: 0.55,
              ease: "power2.inOut",
            },
            2.35
          );
      }

      if (curB && sayB) {
        buildTl
          .add(() => {
            sayB.textContent = dict.hero.ghostSayDone;
          }, 1.95)
          .to(
            curB,
            {
              left: "64%",
              top: "92%",
              autoAlpha: 0,
              duration: 0.5,
              ease: "power2.inOut",
            },
            2.45
          );
      }
    };

    const veilActive = document
      .getElementById("veil")
      ?.classList.contains("is-active");
    if (document.documentElement.classList.contains("is-loaded") && !veilActive) {
      const t = setTimeout(runLiveBuild, 80);
      return () => {
        clearTimeout(t);
        buildTl?.kill();
      };
    }

    window.addEventListener("rh:veil-reveal", runLiveBuild, { once: true });
    const fallback = setTimeout(runLiveBuild, 3400);

    return () => {
      clearTimeout(fallback);
      window.removeEventListener("rh:veil-reveal", runLiveBuild);
      buildTl?.kill();
    };
  }, [
    dict.hero.ghostSayColor,
    dict.hero.ghostSayDone,
    dict.hero.ghostSayDrag,
    dict.hero.ghostSayType,
    updateSizeReadout,
  ]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || !interactiveReady || prefersReducedMotion()) return;

    let dragging = false;
    let startDist = 1;
    let center = { x: 0, y: 0 };
    const proxy = { s: 1 };

    const onDown = (e: PointerEvent) => {
      const handle = (e.target as HTMLElement | null)?.closest?.<HTMLElement>(
        "[data-handle]"
      );
      if (!handle) return;
      e.preventDefault();
      gsap.killTweensOf(proxy);
      const r = box.getBoundingClientRect();
      center = { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
      startDist = Math.max(
        40,
        Math.hypot(e.clientX - center.x, e.clientY - center.y)
      );
      dragging = true;
      box.classList.add("is-dragging");
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dist = Math.hypot(e.clientX - center.x, e.clientY - center.y);
      const nextScale = Math.max(0.54, Math.min(1.24, dist / startDist));
      proxy.s = nextScale;
      gsap.set(box, { scale: nextScale });
      updateSizeReadout(nextScale);
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      box.classList.remove("is-dragging");
      gsap.to(proxy, {
        s: 1,
        duration: 0.78,
        ease: "elastic.out(1, 0.5)",
        onUpdate: () => {
          gsap.set(box, { scale: proxy.s });
          updateSizeReadout(proxy.s);
        },
      });
    };

    box.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    return () => {
      box.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [interactiveReady, updateSizeReadout]);

  const setupScrollExit = useCallback(() => {
    const sec = sectionRef.current;
    const frame = frameRef.current;
    if (!sec || !frame || prefersReducedMotion()) return;

    const tween = gsap.to(frame, {
      yPercent: -6,
      ease: "none",
      scrollTrigger: {
        trigger: sec,
        start: "top top",
        end: "bottom top",
        scrub: 0.35,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  usePage(setupScrollExit);

  const strokeHex =
    activeSwatch === "cobalt"
      ? "#2541ff"
      : activeSwatch === "ink"
      ? "currentColor"
      : "#ff5b2e";

  return (
    <section
      id="top"
      ref={sectionRef}
      className="hero-section"
      data-swatch={activeSwatch}
    >
      <div ref={frameRef} className="build-frame">
        <div className="build-frame__bar">
          <div className="build-frame__meta">
            <span className="build-frame__dot" aria-hidden="true" />
            <span>{dict.hero.fullName}</span>
            <span className="build-frame__sep" aria-hidden="true">
              ·
            </span>
            <span className="build-frame__uni">{dict.hero.universityLine}</span>
          </div>

          <div className="build-frame__tools">
            <div
              className="build-palette"
              role="group"
              aria-label="Accent swatch"
            >
              <button
                type="button"
                className={`build-swatch build-swatch--ink ${
                  activeSwatch === "ink" ? "is-selected" : ""
                }`}
                aria-label="Ink accent"
                aria-pressed={activeSwatch === "ink"}
                onClick={() => setActiveSwatch("ink")}
              />
              <button
                type="button"
                className={`build-swatch build-swatch--cobalt ${
                  activeSwatch === "cobalt" ? "is-selected" : ""
                }`}
                aria-label="Cobalt accent"
                aria-pressed={activeSwatch === "cobalt"}
                onClick={() => setActiveSwatch("cobalt")}
              />
              <button
                type="button"
                className={`build-swatch build-swatch--vermilion ${
                  activeSwatch === "vermilion" ? "is-selected" : ""
                }`}
                aria-label="Vermilion accent"
                aria-pressed={activeSwatch === "vermilion"}
                onClick={() => setActiveSwatch("vermilion")}
              >
                <span
                  ref={swatchRef}
                  className="build-swatch__ring"
                  aria-hidden="true"
                />
              </button>
            </div>

            <span
              ref={sizeBadgeRef}
              className="build-size-badge"
              aria-live="off"
            >
              Mona Sans · 140 px
            </span>
          </div>
        </div>

        <div className="build-stage">
          <div
            ref={boxRef}
            className={`build-box ${interactiveReady ? "is-interactive" : ""}`}
          >
            <span
              className="build-handle build-handle--nw"
              data-handle="nw"
              aria-hidden="true"
            />
            <span
              className="build-handle build-handle--ne"
              data-handle="ne"
              aria-hidden="true"
            />
            <span
              className="build-handle build-handle--sw"
              data-handle="sw"
              aria-hidden="true"
            />
            <span
              className="build-handle build-handle--se"
              data-handle="se"
              aria-hidden="true"
            />

            <FluidWordmark
              text={SITE_META.wordmark}
              variant="hero"
              srText={`${dict.hero.fullName}, ${dict.hero.roleLine}`}
            />
          </div>

          <div
            ref={cursorARef}
            className="ghost-cursor ghost-cursor--a"
            aria-hidden="true"
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <path
                d="M3 2.5L16.5 9.2L10.2 11.1L7.8 17.2L3 2.5Z"
                fill="#2541ff"
                stroke="#f5f5f3"
                strokeWidth="1.4"
              />
            </svg>
            <span ref={sayARef} className="ghost-cursor__pill">
              {dict.hero.ghostSayType}
            </span>
          </div>

          <div
            ref={cursorBRef}
            className="ghost-cursor ghost-cursor--b"
            aria-hidden="true"
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <path
                d="M3 2.5L16.5 9.2L10.2 11.1L7.8 17.2L3 2.5Z"
                fill="#ff5b2e"
                stroke="#f5f5f3"
                strokeWidth="1.4"
              />
            </svg>
            <span
              ref={sayBRef}
              className="ghost-cursor__pill ghost-cursor__pill--warm"
            >
              {dict.hero.ghostSayColor}
            </span>
          </div>
        </div>

        <div className="hero-bottom">
          <p className="hero-statement">
            {dict.hero.statement}{" "}
            <span className="hero-accent">
              {dict.hero.accentPhrase}
              <svg
                className="hero-underline"
                viewBox="0 0 220 14"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  ref={underlineRef}
                  d="M3 10.5C56 4.2 148 2.8 217 8.4"
                  stroke={strokeHex}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </p>

          <div className="hero-ctas">
            <Link
              href={prefixPath(dict.lang, "/work")}
              className="btn-fill"
              data-fill
            >
              <span className="btn-fill__bg" aria-hidden="true" />
              <span>{dict.hero.primaryCta}</span>
            </Link>

            <button
              type="button"
              onClick={() => setCmdkOpen(true)}
              className="btn-fill btn-fill--ghost"
              data-fill
            >
              <span className="btn-fill__bg" aria-hidden="true" />
              <span>{dict.hero.secondaryCta} (⌘K)</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
