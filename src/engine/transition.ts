import { gsap } from "gsap";
import { ease, prefersReducedMotion } from "./env";
import { syncVeilProgress } from "./loader";

export type Transition = {
  leave: (curtain: HTMLElement, nextHref?: string) => Promise<unknown> | gsap.core.Animation;
  enter: (curtain: HTMLElement) => Promise<unknown> | gsap.core.Animation;
};

export function labelForHref(href?: string): string {
  if (!href) return "HOME · INDEX";
  const path = href.split("?")[0].split("#")[0];
  const isId = path === "/id" || path.startsWith("/id/");
  if (path.includes("careercode"))
    return isId ? "CAREERCODE · PITCH BISNIS" : "CAREERCODE · PITCH DECK";
  if (path.includes("obatin"))
    return isId ? "STUDI 01 · OBATIN" : "CASE 01 · OBATIN";
  if (path.includes("warehouse-track"))
    return isId ? "STUDI 02 · WAREHOUSE TRACK" : "CASE 02 · WAREHOUSE TRACK";
  if (path.includes("pelita-bahagia"))
    return isId ? "STUDI 03 · PELITA BAHAGIA" : "CASE 03 · PELITA BAHAGIA";
  if (path.endsWith("/work"))
    return isId ? "KARYA · KATALOG" : "WORK · CATALOG";
  if (path.endsWith("/motionlab"))
    return isId ? "MOTIONLAB · PANGGUNG" : "MOTIONLAB · STAGE";
  if (path.endsWith("/record"))
    return isId ? "REKAM JEJAK · LEDGER" : "RECORD · LEDGER";
  if (path.endsWith("/about"))
    return isId ? "PROFIL · MEJA KERJA" : "ABOUT · WORKBENCH";
  if (path === "/id") return "BERANDA · ID";
  if (path === "/") return "HOME · EN";
  return "HERKY.";
}

const progressState = { v: 0 };

let current: Transition = {
  leave: (c, nextHref) => {
    const label = c.querySelector<HTMLElement>("[data-curtain-label]");
    const center = c.querySelector<HTMLElement>("[data-curtain-center]");
    if (label) label.textContent = labelForHref(nextHref);
    progressState.v = 0;
    syncVeilProgress(c, 0);

    return gsap
      .timeline()
      .set(c, {
        autoAlpha: 1,
        clipPath: "inset(100% 0% 0% 0%)",
      })
      .to(c, {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.28,
        ease: ease.inOut,
      })
      .fromTo(
        center,
        { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.22, ease: ease.out },
        "-=0.14"
      )
      .to(
        progressState,
        {
          v: 76,
          duration: 0.3,
          ease: "power2.out",
          onUpdate: () => syncVeilProgress(c, progressState.v),
        },
        0.04
      );
  },
  enter: (c) => {
    const center = c.querySelector<HTMLElement>("[data-curtain-center]");
    return gsap
      .timeline()
      .to(progressState, {
        v: 100,
        duration: 0.14,
        ease: "power1.out",
        onUpdate: () => syncVeilProgress(c, progressState.v),
      })
      .to(
        center,
        { y: -12, autoAlpha: 0, duration: 0.18, ease: ease.inOut },
        "-=0.04"
      )
      .to(
        c,
        {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.3,
          ease: ease.inOut,
        },
        "-=0.1"
      )
      .set(c, { autoAlpha: 0 });
  },
};

const reduced: Transition = {
  leave: (c, nextHref) => {
    const label = c.querySelector<HTMLElement>("[data-curtain-label]");
    if (label) label.textContent = labelForHref(nextHref);
    syncVeilProgress(c, 100);
    return gsap
      .timeline()
      .set(c, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)" })
      .fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.14 });
  },
  enter: (c) => gsap.to(c, { autoAlpha: 0, duration: 0.14 }),
};

export const setTransition = (t: Transition) => {
  current = t;
};
const pick = () => (prefersReducedMotion() ? reduced : current);
const curtain = () => document.getElementById("curtain") as HTMLElement;

export const playLeave = (nextHref?: string) =>
  Promise.resolve(pick().leave(curtain(), nextHref));
export const playEnter = () => Promise.resolve(pick().enter(curtain()));
