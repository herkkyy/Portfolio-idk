import { gsap } from "gsap";
import { ease, prefersReducedMotion } from "./env";

export type Transition = {
  leave: (curtain: HTMLElement, nextHref?: string) => Promise<unknown> | gsap.core.Animation;
  enter: (curtain: HTMLElement) => Promise<unknown> | gsap.core.Animation;
};

function labelForHref(href?: string): string {
  if (!href) return "INDEX";
  const path = href.split("?")[0].split("#")[0];
  const isId = path === "/id" || path.startsWith("/id/");
  if (path.includes("obatin")) return isId ? "STUDI 01 · OBATIN" : "CASE 01 · OBATIN";
  if (path.includes("warehouse-track"))
    return isId ? "STUDI 02 · WAREHOUSE TRACK" : "CASE 02 · WAREHOUSE TRACK";
  if (path.includes("pelita-bahagia"))
    return isId ? "STUDI 03 · PELITA BAHAGIA" : "CASE 03 · PELITA BAHAGIA";
  if (path.endsWith("/about"))
    return isId ? "PROFIL & REKAM JEJAK" : "ABOUT & RECORD";
  if (path === "/id") return "BAHASA INDONESIA";
  if (path === "/") return "ENGLISH INDEX";
  return "RIZKY HERLY";
}

let current: Transition = {
  leave: (c, nextHref) => {
    const label = c.querySelector<HTMLElement>("[data-curtain-label]");
    if (label) label.textContent = labelForHref(nextHref);
    return gsap
      .timeline()
      .set(c, { autoAlpha: 1 })
      .fromTo(
        c.querySelector(".curtain__panel"),
        { yPercent: 100 },
        { yPercent: 0, duration: 0.65, ease: ease.inOut }
      )
      .fromTo(
        label,
        { yPercent: 60, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.35, ease: ease.out },
        "-=0.28"
      );
  },
  enter: (c) => {
    const label = c.querySelector<HTMLElement>("[data-curtain-label]");
    return gsap
      .timeline()
      .to(label, { yPercent: -50, autoAlpha: 0, duration: 0.25, ease: ease.inOut })
      .to(
        c.querySelector(".curtain__panel"),
        { yPercent: -100, duration: 0.72, ease: ease.inOut },
        "-=0.12"
      )
      .set(c, { autoAlpha: 0 });
  },
};

const reduced: Transition = {
  leave: (c) =>
    gsap
      .timeline()
      .set(c, { autoAlpha: 1 })
      .fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.16 }),
  enter: (c) => gsap.to(c, { autoAlpha: 0, duration: 0.16 }),
};

export const setTransition = (t: Transition) => {
  current = t;
};
const pick = () => (prefersReducedMotion() ? reduced : current);
const curtain = () => document.getElementById("curtain") as HTMLElement;

export const playLeave = (nextHref?: string) =>
  Promise.resolve(pick().leave(curtain(), nextHref));
export const playEnter = () => Promise.resolve(pick().enter(curtain()));
