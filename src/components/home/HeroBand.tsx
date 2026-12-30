"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { scrollToTarget } from "@/engine";
import { releaseBootScroll } from "@/engine/scroll";
import { onVeilReveal } from "@/engine/veil";
import type { SiteDictionary } from "@/data/types";
import { BandungSketch } from "./BandungSketch";
import { coverIntro } from "./coverIntro";
import styles from "./Cover.module.css";

// Each outline occupies the full 100-unit square, including its counters.
const lettering = {
  R: "M1 0H61Q99 0 99 24V33Q99 48 72 50Q99 51 99 65V99Q99 100 98 100H54Q53 100 53 99V60Q53 55 49 55H46V99Q46 100 45 100H1Q0 100 0 99V1Q0 0 1 0Z M46 15V42H49Q54 42 54 37V20Q54 15 49 15Z",
  I: "M2 0H98Q100 0 100 1V99Q100 100 98 100H2Q0 100 0 99V1Q0 0 2 0Z",
  Z: "M1 0H99Q100 0 100 1V27L47 74H99Q100 74 100 75V99Q100 100 99 100H1Q0 100 0 99V73L53 26H1Q0 26 0 25V1Q0 0 1 0Z",
  K: "M1 0H44V43L57 0H99L76 48L100 100H55L44 55V100H1Q0 100 0 99V1Q0 0 1 0Z",
  Y: "M0 0H43L50 43L57 0H100L73 65V99Q73 100 72 100H28Q27 100 27 99V65Z",
  H: "M1 0H47V39H53V0H99Q100 0 100 1V99Q100 100 99 100H53V60H47V100H1Q0 100 0 99V1Q0 0 1 0Z",
  E: "M1 0H100V24H45V38H98V60H45V76H100V100H1Q0 100 0 99V1Q0 0 1 0Z",
  L: "M1 0H59V70H100V100H1Q0 100 0 99V1Q0 0 1 0Z",
};
const columns = [
  ["R", "H", 23, .68],
  ["I", "E", 12, .60],
  ["Z", "R", 25, .515],
  ["K", "L", 19, .42],
  ["Y", "Y", 21, .31],
] as const;

export function HeroBand({ dict }: { dict: SiteDictionary }) {
  const ref = useRef<HTMLElement>(null);
  const id = dict.lang === "id";

  useLayoutEffect(() => {
    const cover = ref.current!;
    const name = cover.querySelector<HTMLElement>("[data-kinetic-name]")!;
    const drawing = cover.querySelector<SVGSVGElement>("svg")!;
    const letters = [...name.querySelectorAll<SVGSVGElement>("svg")];
    const words = [...name.querySelectorAll<HTMLElement>("[data-word]")];
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const base = columns.map(c => Number(c[3]));
    const position = base.slice();
    let targets = base;
    let raf = 0;
    let last = 0;
    let previousX = -1, previousY = -1, nextWord = 0;
    let intro: gsap.core.Timeline | undefined;
    let active = false;

    const paint = (time: number) => {
      const step = 1 - Math.exp(-Math.max(0, Math.min(48, time - last)) / 142);
      last = time;
      let changing = false;
      position.forEach((value, i) => {
        const distance = targets[i] - value;
        const moving = Math.abs(distance) > .0005;
        if (moving) changing = true;
        const p = position[i] = moving ? value + distance * step : targets[i];
        letters[2 * i].style.transform = `scaleY(${p})`;
        letters[2 * i + 1].style.transform = `scaleY(${1 - p})`;
      });
      raf = changing ? requestAnimationFrame(paint) : 0;
    };
    const move = (next: number[]) => {
      targets = next;
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(paint);
    };
    const rest = () => {
      if (motion.matches || !active) return;
      previousX = -1;
      move(base);
    };
    const follow = (event: PointerEvent) => {
      if (motion.matches || !active || !event.isPrimary) return;
      const rect = name.getBoundingClientRect();
      const x = (event.clientX - rect.x) / rect.width;
      const y = (event.clientY - rect.y) / rect.height;
      let left = 0;
      move(columns.map(([, , width]) => {
        const center = (left + width / 2) / 100;
        left += width;
        const influence = Math.exp(-4 * (center - x) ** 2);
        return .5 + .245 * Math.sin(3.8 * (center - x)) +
          (.5 - y) * .32 * influence;
      }));
      if (event.pointerType === "touch") return;
      if (previousX >= 0 && Math.hypot(event.clientX - previousX, event.clientY - previousY) < 62) return;
      previousX = event.clientX;
      previousY = event.clientY;
      const word = words[nextWord++ % words.length];
      const px = Math.min(rect.width - 40, Math.max(40, x * rect.width));
      word.style.transform = `translate3d(${px}px,${y * rect.height}px,0)`;
      word.getAnimations().forEach(a => a.cancel());
      word.animate([{ opacity: 1 }, { opacity: 1, offset: .54 }, { opacity: 0 }], { duration: 1560 });
    };
    const settle = () => {
      if (active) return;
      active = true;
      intro?.progress(1, true).kill();
      cover.dataset.building = "false";
      cover.dataset.ready = "true";
      gsap.set([drawing, name], { clearProps: "transform,opacity" });
      gsap.set(letters, { clearProps: "--unfold" });
      releaseBootScroll();
    };
    const preference = () => {
      if (!motion.matches) return;
      settle();
      cancelAnimationFrame(raf);
      raf = 0;
      targets = base;
      position.splice(0, position.length, ...base);
      paint(last);
      words.forEach(word => word.getAnimations().forEach(a => a.cancel()));
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Tab") settle();
    };
    const enter = () => {
      if (active || motion.matches || scrollY > 1 || location.hash) return settle();
      intro = coverIntro(cover, drawing, name, settle);
    };

    if (document.documentElement.dataset.bootLock === "home" && !location.hash) {
      window.scrollTo(0, 0);
    }
    cover.dataset.building = "true";
    if (motion.matches || scrollY > 1 || location.hash) settle();
    const unbind = onVeilReveal(enter);
    motion.addEventListener("change", preference);
    name.addEventListener("pointermove", follow);
    name.addEventListener("pointerleave", rest);
    name.addEventListener("pointercancel", rest);
    window.addEventListener("keydown", onKey);
    return () => {
      intro?.kill();
      cancelAnimationFrame(raf);
      unbind();
      motion.removeEventListener("change", preference);
      name.removeEventListener("pointermove", follow);
      name.removeEventListener("pointerleave", rest);
      name.removeEventListener("pointercancel", rest);
      window.removeEventListener("keydown", onKey);
      if (!cover.isConnected) releaseBootScroll();
    };
  }, []);

  const phrase = id ? "Aku merancang basis data dan membangun sistem di Bandung." : "I design databases and build backends in Bandung.";
  return (
    <section ref={ref} id="top" className={`hero-section ${styles.cover}`} data-portfolio-cover>
      <div className={styles.signature} data-signature aria-hidden="true">
        <span>herky.</span><span>Bandung, Indonesia</span>
      </div>
      <p className={styles.openingLine} aria-hidden="true" data-opening-line>
        {phrase.split(" ").map((word, i) => <span key={i}><span>{word}</span>{" "}</span>)}
      </p>
      <BandungSketch className={styles.sketch} />
      <svg aria-hidden="true" data-ink-study className={styles.study} viewBox="0 0 1500 860"
        fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" preserveAspectRatio="none">
        <path pathLength="100" d="M491 414 Q474 437 420 469 C444 455 468 450 518 442 Q604 432 653 434 L638 425 Q616 398 614 335 L605 343" />
        <path pathLength="100" d="M1091 71 Q1092 95 1078 124 C1022 237 994 322 997 446 Q1005 605 1066 730 C1101 794 1145 822 1180 873" />
        <path pathLength="100" d="M837 289 Q820 265 819 230 L826 253 C837 277 856 295 892 316" />
        <path pathLength="100" d="M696 548 Q784 472 845 478 C937 491 968 569 976 652 L973 635" />
      </svg>
      <div className={styles.caption}>
        <button type="button" onClick={() => scrollToTarget("#decide")}>
          [{id ? "Gulir untuk menjelajah" : "Scroll to explore"}]
        </button>
        <p>{id ? "Saya Rizky Ananda Herly, mahasiswa Sistem Informasi di Telkom University. Saya merancang basis data dan membangun backend." :
          "I’m Rizky Ananda Herly. I study Information Systems at Telkom University and build backends and databases in Bandung."}</p>
      </div>
      <h1 className={styles.name} data-kinetic-name aria-label={dict.hero.fullName}>
        {columns.map(([top, bottom, width, split], i) => (
          <span key={i} className={styles.column} data-pair aria-hidden="true" style={{ flex: width }}>
            {[top, bottom].map((key, row) => (
              <svg key={row} viewBox="0 0 100 100" preserveAspectRatio="none"
                style={{ transform: `scaleY(${row ? 1 - split : split})` }} data-letter={key}>
                <path fillRule="evenodd" d={lettering[key]} />
              </svg>
            ))}
          </span>
        ))}
        <span className={styles.trail} aria-hidden="true">
          {phrase.split(" ").map((word, i) => <span key={i} data-word>{word}</span>)}
        </span>
      </h1>
    </section>
  );
}
