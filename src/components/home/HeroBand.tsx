"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FluidWordmark } from "@/components/FluidWordmark";
import { scrollToTarget } from "@/engine";
import { onVeilReveal } from "@/engine/veil";
import { isTouch } from "@/engine/env";
import { usePage } from "@/engine/next";
import { SITE_META } from "@/data/site";
import type { SiteDictionary } from "@/data/types";
import styles from "./Home.module.css";

gsap.registerPlugin(ScrollTrigger);

function announceBuild(progress: number) {
  window.dispatchEvent(new CustomEvent("rh:hero-progress", { detail: { progress } }));
}

export function HeroBand({ dict }: { dict: SiteDictionary }) {
  const sectionRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const statementRef = useRef<HTMLParagraphElement>(null);
  const underlineRef = useRef<SVGPathElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current!;
    const box = boxRef.current!;
    const statement = statementRef.current!;
    const path = underlineRef.current!;
    const mark = box.querySelector<HTMLElement>(".fluid-wordmark")!;
    const size = box.querySelector<HTMLElement>(".build-size-badge")!;
    const ruler = section.querySelector<HTMLElement>(".hero-gap-ruler")!;
    const gapText = ruler.querySelector<HTMLElement>(".hero-gap-ruler__pill")!;
    const frame = section.querySelector<HTMLElement>(".hero-intro-frame")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const clock = { progress: 0 };
    const scale = { value: 1 };
    let timeline: gsap.core.Timeline | undefined;
    let settled = false;
    let disposed = false;
    let drag: { id: number; x: number; y: number; distance: number } | null = null;

    const measure = () => {
      const fontSize = Number(mark.dataset.fontSize);
      size.textContent = fontSize
        ? `Bricolage · ${Math.round(fontSize * scale.value)} px`
        : `${Math.round(mark.offsetWidth * scale.value)} × ${Math.round(mark.offsetHeight * scale.value)}`;
      if (settled) return;
      const gap = Math.round(statement.getBoundingClientRect().top - box.getBoundingClientRect().bottom);
      ruler.style.height = `${Math.max(0, gap)}px`;
      ruler.hidden = gap < 24;
      gapText.textContent = gap > 0 ? `${gap} px` : "";
    };
    const paintScale = () => {
      gsap.set(box, { scale: scale.value });
      measure();
    };
    const settle = () => {
      if (settled) return;
      settled = true;
      timeline?.kill();
      section.dataset.building = "false";
      section.dataset.ready = "true";
      box.classList.remove("is-selected");
      box.classList.toggle("is-interactive", !motion.matches);
      gsap.set([box, frame, statement, mark, ruler, path], {
        clearProps: "transform,opacity,clipPath,filter,strokeDasharray,strokeDashoffset",
      });
      scale.value = 1;
      measure();
      announceBuild(1);
    };
    const enter = () => {
      if (disposed || settled) return;
      if (motion.matches || scrollY > 1) return settle();
      section.dataset.building = "true";
      box.classList.add("is-selected");
      const length = path.getTotalLength();
      timeline = gsap.timeline({
        onUpdate: () => announceBuild(clock.progress),
        onComplete: settle,
      });
      timeline
        .to(clock, { progress: 1, duration: 1, ease: "none" }, 0)
        .fromTo(frame, { clipPath: "inset(0 100% 100% 0)" }, {
          clipPath: "inset(0% 0% 0% 0%)", duration: 0.19, ease: "power2.inOut",
        }, 0)
        .fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.13 }, 0.10)
        .fromTo(statement, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.13 }, 0.19)
        .to(scale, { value: 1, duration: 0.35, ease: "power3.inOut", onUpdate: paintScale }, 0.30)
        .fromTo(mark, { filter: "grayscale(1)" }, { filter: "grayscale(0)", duration: 0.13 }, 0.55)
        .fromTo(ruler, { opacity: 0 }, { opacity: 1, duration: 0.07 }, 0.63)
        .fromTo(path, { strokeDasharray: length, strokeDashoffset: length }, {
          strokeDashoffset: 0, duration: 0.27, ease: "power2.inOut",
        }, 0.64)
        .to([frame, ruler], { opacity: 0, duration: 0.09 }, 0.91)
        .duration(2.45);
    };

    const cancelDrag = () => {
      drag = null;
      gsap.killTweensOf(scale);
      box.classList.remove("is-dragging", "is-selected");
      scale.value = 1;
      paintScale();
    };
    const onPreference = () => {
      settle();
      cancelDrag();
      box.classList.toggle("is-interactive", !motion.matches);
      gsap.killTweensOf(path);
      gsap.set(path, { strokeDashoffset: 0 });
    };
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary || motion.matches) return;
      const handle = (event.target as Element).closest("[data-handle]");
      settle();
      if (!handle) return;
      event.preventDefault();
      gsap.killTweensOf(scale);
      const rect = box.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      drag = {
        id: event.pointerId, x, y,
        distance: Math.max(40, Math.hypot(event.clientX - x, event.clientY - y)) / scale.value,
      };
      box.setPointerCapture(event.pointerId);
      box.classList.add("is-selected", "is-dragging");
    };
    const onMove = (event: PointerEvent) => {
      if (!settled || motion.matches) return;
      if (drag && event.pointerId === drag.id) {
        const distance = Math.hypot(event.clientX - drag.x, event.clientY - drag.y);
        scale.value = gsap.utils.clamp(0.54, 1.15, distance / drag.distance);
        paintScale();
      } else if (event.pointerType !== "touch" && !isTouch()) {
        const { top, bottom, left, right } = box.getBoundingClientRect();
        box.classList.toggle("is-selected",
          event.clientX >= left - 40 && event.clientX <= right + 40 &&
          event.clientY >= top - 40 && event.clientY <= bottom + 40
        );
      }
    };
    const onUp = () => {
      if (!drag) return;
      drag = null;
      box.classList.remove("is-dragging");
      window.dispatchEvent(new CustomEvent("rh:hero-handle-snap"));
      gsap.to(scale, { value: 1, duration: 1.1, ease: "elastic.out(1, 0.45)", onUpdate: paintScale });
    };
    const redraw = () => {
      if (!settled || motion.matches) return;
      const length = path.getTotalLength();
      gsap.fromTo(path, { strokeDasharray: length, strokeDashoffset: length }, {
        strokeDashoffset: 0, duration: 0.62, ease: "power2.out", overwrite: true,
      });
    };
    const onScroll = () => {
      if (scrollY > 1) settle();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(mark);
    resize.observe(statement);
    resize.observe(section);
    const fontObserver = new MutationObserver(measure);
    fontObserver.observe(mark, { attributes: true, attributeFilter: ["data-font-size"] });
    if (motion.matches) settle();
    else {
      scale.value = 0.56;
      paintScale();
      gsap.set([box, statement], { opacity: 0 });
    }
    const unbind = onVeilReveal(() => { void document.fonts.ready.then(enter); });
    motion.addEventListener("change", onPreference);
    section.addEventListener("pointerdown", onDown);
    statement.addEventListener("pointerenter", redraw);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", settle, { passive: true, once: true });
    return () => {
      disposed = true;
      timeline?.kill();
      gsap.killTweensOf([scale, path]);
      unbind();
      resize.disconnect();
      fontObserver.disconnect();
      motion.removeEventListener("change", onPreference);
      section.removeEventListener("pointerdown", onDown);
      statement.removeEventListener("pointerenter", redraw);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", settle);
    };
  }, []);

  usePage(useCallback(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const section = sectionRef.current!;
      gsap.timeline({
        scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true },
      })
        .to(section.querySelector(".build-stage"), { opacity: 0, yPercent: -6, ease: "none" }, 0)
        .to(section.querySelector(".hero-bottom"), { yPercent: -65, ease: "none" }, 0);
    });
    return () => media.revert();
  }, []));

  return (
    <section id="top" ref={sectionRef} className={`hero-section ${styles.hero}`}
      data-ghosts-stay="true" data-building="false">
      <div className="hero-canvas">
        <div className="hero-intro-frame" aria-hidden="true">
          <span className="hero-intro-frame__tag"># Hero</span>
        </div>
        <div className="build-stage">
          <div ref={boxRef} className="build-box">
            {["nw", "ne", "sw", "se"].map((corner) => (
              <span key={corner} className={`build-handle build-handle--${corner}`}
                data-handle={corner} aria-hidden="true" />
            ))}
            <FluidWordmark text={SITE_META.wordmark} variant="hero"
              srText={`${dict.hero.fullName}, ${dict.hero.roleLine}`} />
            <span className="build-size-badge" aria-hidden="true" />
          </div>
        </div>
        <div className="hero-bottom">
          <div className="hero-gap-ruler" aria-hidden="true">
            <span className="hero-gap-ruler__line" />
            <span className="hero-gap-ruler__pill" />
          </div>
          <p ref={statementRef} className="hero-statement">
            <span className="hero-statement__lead">{dict.hero.statement}</span>{" "}
            <span className="hero-accent">
              {dict.hero.accentPhrase}
              <svg className="hero-underline" viewBox="0 0 300 22" fill="none"
                preserveAspectRatio="none" aria-hidden="true">
                <path ref={underlineRef} d="M4 12C70 6 120 19 180 19S265 8 296 12"
                  stroke="#ff5b2e" strokeWidth="7" strokeLinecap="round" />
              </svg>
            </span>
          </p>
          <button type="button" className="hero-scroll-cue" onClick={() => scrollToTarget("#decide")}>
            <span>{dict.hero.scrollHint}</span>
            <span className="hero-scroll-cue__arrow" aria-hidden="true">↓</span>
          </button>
        </div>
      </div>
    </section>
  );
}
