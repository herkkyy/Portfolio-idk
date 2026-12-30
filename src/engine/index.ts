import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initScroll, releaseBootScroll, resetScroll, scrollToTarget, startScroll, stopScroll } from "./scroll";
import { initReveals } from "./reveal";
import { initCursor, initMagnetic } from "./interactions";
import { runLoader } from "./loader";
import { playEnter, playLeave, resetVeilSurface } from "./transition";
import { prefersReducedMotion } from "./env";
import { waitForFrameRun } from "./frameReady";
import { prepareScene } from "./prepareScene";

export { onScroll, scrollState, scrollToTarget, stopScroll, startScroll } from "./scroll";
export { resetVeilSurface, setTransition, skipNextVeilEnter } from "./transition";
export { ease, isTouch, isMobile, prefersReducedMotion } from "./env";

export type PageFn = (page: {
  intro: gsap.core.Timeline;
  path: string;
}) => void | (() => void);

const pageFns = new Set<PageFn>();
const fnCleanups = new Map<PageFn, () => void>();
const cleanups: (() => void)[] = [];
let ctx: gsap.Context | null = null;
let intro: gsap.core.Timeline | null = null;
let ready = false;
let booted = false;

export function onPage(fn: PageFn) {
  pageFns.add(fn);
  if (ready) runPageFn(fn);
  return () => {
    pageFns.delete(fn);
    const off = fnCleanups.get(fn);
    if (off) {
      fnCleanups.delete(fn);
      off();
    }
  };
}

function runPageFn(fn: PageFn) {
  const prev = fnCleanups.get(fn);
  if (prev) {
    fnCleanups.delete(fn);
    prev();
  }
  ctx?.add(() => {
    const c = fn({ intro: intro!, path: location.pathname });
    if (typeof c === "function") fnCleanups.set(fn, c);
  });
}

export function syncFlags() {
  const h = document.documentElement.classList;
  h.add("js", "is-booted");
  h.toggle("motion", !prefersReducedMotion());
  const isId =
    location.pathname === "/id" || location.pathname.startsWith("/id/");
  document.documentElement.lang = isId ? "id" : "en";
}

function initPage() {
  syncFlags();
  document.getElementById("cursor")?.classList.remove("is-active");
  ctx = gsap.context(() => {
    intro = initReveals(document);
    const offMag = initMagnetic(document);
    cleanups.push(offMag);
  });
  const reveal = () => intro?.play();
  window.addEventListener("rh:veil-reveal", reveal, { once: true });
  cleanups.push(() => window.removeEventListener("rh:veil-reveal", reveal));
  ready = true;
  pageFns.forEach(runPageFn);
  gsap.delayedCall(0.05, () => ScrollTrigger.refresh());
}

export async function boot(setup?: () => void) {
  if (booted) return;
  booted = true;
  syncFlags();
  initScroll();
  initCursor();
  setup?.();
  stopScroll();
  // Let the CSS stroke paint while React finishes mounting the rest of Home.
  const drawing = document.documentElement.dataset.bootLock === "home";
  if (drawing) {
    await waitForFrameRun(250);
    if (ready || document.documentElement.dataset.veilNav) return;
  }
  initPage();
  try {
    await runLoader();
  } finally {
    if (!document.querySelector("[data-portfolio-cover][data-first-visit]:not([data-ready])")) {
      releaseBootScroll();
    }
    startScroll();
  }
  if (!drawing) ScrollTrigger.refresh();
  if (intro?.paused()) intro.play();
}

export async function leave(nextHref?: string) {
  if (nextHref) prepareScene(nextHref);
  stopScroll();
  releaseBootScroll();
  await playLeave(nextHref);
}

export function cleanup() {
  if (!ready) return;
  ready = false;
  fnCleanups.forEach((off) => off());
  fnCleanups.clear();
  cleanups.splice(0).forEach((c) => c());
  ctx?.revert();
  ctx = null;
}

export async function enter({ transition = true, scrollTop = true } = {}) {
  if (!booted) return;
  releaseBootScroll();
  cleanup();
  if (scrollTop) resetScroll();
  initPage();
  if (transition) {
    await playEnter();
  } else {
    resetVeilSurface();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
    }
  }
  startScroll();
  ScrollTrigger.refresh();
  if (intro?.paused()) intro.play();
  if (location.hash) {
    const el = document.querySelector<HTMLElement>(location.hash);
    if (el) {
      requestAnimationFrame(() => { if (el.isConnected) scrollToTarget(el); });
    }
  }
}
