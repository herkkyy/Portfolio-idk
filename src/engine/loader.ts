import { gsap } from "gsap";
import { ease, prefersReducedMotion } from "./env";

let format = (p: number) => `${Math.round(p)} %`;
export const setLoaderFormat = (fn: (p: number) => string) => {
  format = fn;
};

let exit: ((root: HTMLElement) => gsap.core.Timeline) | null = null;
export const setLoaderExit = (fn: (root: HTMLElement) => gsap.core.Timeline) => {
  exit = fn;
};

const FIRST_NAV_MIN = 0.95;
const REPEAT_NAV_MIN = 0.36;
const NAV_CAP = 1.42;

export function syncVeilProgress(root: HTMLElement, pct: number) {
  const clamped = Math.max(0, Math.min(100, pct));
  const fill = root.querySelector<HTMLElement>("[data-veil-fill]");
  const count = root.querySelector<HTMLElement>("[data-loader-count], [data-veil-pct]");
  if (fill) {
    fill.style.width = `${Math.max(4, clamped)}%`;
  }
  if (count) {
    count.textContent = format(clamped);
  }
}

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
  if (!root) {
    document.documentElement.classList.add("is-loaded");
    return;
  }

  let seen = false;
  try {
    seen = sessionStorage.getItem("rh-built") === "1";
    sessionStorage.setItem("rh-built", "1");
  } catch {}

  if (prefersReducedMotion() || performance.now() / 1000 >= NAV_CAP) {
    return finish(root);
  }

  const minFromNav = seen ? REPEAT_NAV_MIN : FIRST_NAV_MIN;
  const tasks = criticalAssets();
  let done = 0;
  let skipped = false;
  const shown = { v: Math.min(48, (performance.now() / 1000 / minFromNav) * 45) };
  const target = { v: 42 };

  if (tasks.length === 0) {
    target.v = 100;
  } else {
    tasks.forEach((t) =>
      t.then(() => {
        done++;
        target.v = Math.max(42, (done / tasks.length) * 100);
      })
    );
  }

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
        if (goal >= 99 && shown.v > 98.4) shown.v = 100;
      }
      syncVeilProgress(root, shown.v);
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
      yPercent: -35,
      autoAlpha: 0,
      duration: 0.22,
      ease: ease.inOut,
    })
    .to(
      root,
      {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.38,
        ease: ease.inOut,
      },
      "-=0.14"
    );

  finish(root);
}

function finish(root: HTMLElement) {
  root.hidden = true;
  document.documentElement.classList.add("is-loaded");
}
