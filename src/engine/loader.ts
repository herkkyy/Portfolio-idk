import { gsap } from "gsap";
import { ease, prefersReducedMotion } from "./env";

let format = (p: number) => String(Math.round(p)).padStart(3, "0");
export const setLoaderFormat = (fn: (p: number) => string) => {
  format = fn;
};

let exit: ((root: HTMLElement) => gsap.core.Timeline) | null = null;
export const setLoaderExit = (fn: (root: HTMLElement) => gsap.core.Timeline) => {
  exit = fn;
};

// Measured from navigation start (performance.now()) so throttled 4G phones stay well under 2.4s total
const FIRST_NAV_MIN = 0.62;
const REPEAT_NAV_MIN = 0.2;
const NAV_CAP = 0.92;

function criticalAssets(): Promise<unknown>[] {
  const imgs = [
    ...document.querySelectorAll<HTMLImageElement>(
      "img[data-critical], [data-intro] img"
    ),
  ];
  return [
    document.fonts.ready,
    ...imgs.map((i) =>
      i.complete ? Promise.resolve() : i.decode().catch(() => {})
    ),
  ];
}

export async function runLoader(): Promise<void> {
  const root = document.getElementById("loader");
  if (!root) return;

  let seen = false;
  try {
    seen = sessionStorage.getItem("rh-built") === "1";
    sessionStorage.setItem("rh-built", "1");
  } catch {}

  if (prefersReducedMotion()) {
    return finish(root);
  }

  // If JS arrived after NAV_CAP on a slow network, release immediately without holding the visitor
  if (performance.now() / 1000 >= NAV_CAP) {
    return finish(root);
  }

  const minFromNav = seen ? REPEAT_NAV_MIN : FIRST_NAV_MIN;
  const count = root.querySelector<HTMLElement>("[data-loader-count]");
  const bar = root.querySelector<HTMLElement>("[data-loader-bar]");
  const tasks = criticalAssets();
  let done = 0;
  let skipped = false;
  const shown = { v: Math.min(85, (performance.now() / 1000 / minFromNav) * 60) };
  const target = { v: 35 };
  tasks.forEach((t) =>
    t.then(() => {
      done++;
      target.v = Math.max(35, (done / tasks.length) * 100);
    })
  );

  const onSkip = () => {
    skipped = true;
  };
  addEventListener("pointerdown", onSkip, { once: true });
  addEventListener("keydown", onSkip, { once: true });

  await new Promise<void>((resolve) => {
    const tick = () => {
      const sinceNav = performance.now() / 1000;
      if (skipped || sinceNav >= NAV_CAP) {
        shown.v = 100;
      } else {
        const timeCap = Math.min(100, (sinceNav / minFromNav) * 100);
        const goal = Math.min(target.v, timeCap);
        shown.v += (goal - shown.v) * 0.34;
        if (goal >= 99 && shown.v > 98.5) shown.v = 100;
      }
      if (count) count.textContent = format(shown.v);
      if (bar) bar.style.transform = `scaleX(${shown.v / 100})`;
      if (shown.v >= 100) {
        gsap.ticker.remove(tick);
        resolve();
      }
    };
    gsap.ticker.add(tick);
  });

  removeEventListener("pointerdown", onSkip);
  removeEventListener("keydown", onSkip);

  if (exit) {
    await exit(root);
    return finish(root);
  }
  await gsap
    .timeline()
    .to(root.querySelectorAll("[data-loader-out]"), {
      yPercent: -105,
      duration: 0.32,
      ease: ease.inOut,
      stagger: 0.03,
    })
    .to(
      root,
      {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.44,
        ease: ease.inOut,
      },
      "-=0.22"
    );
  finish(root);
}

function finish(root: HTMLElement) {
  root.hidden = true;
  document.documentElement.classList.add("is-loaded");
}
