import { gsap } from "gsap";
import { prefersReducedMotion } from "./env";
import { isBootBusy, setVeilMode, syncVeilDom, veilState } from "./veil";
import { consumeSkipVeilEnter, skipNextVeilEnter } from "./veilBypass";
import { VEIL_TIMINGS } from "./veilTiming";

export { skipNextVeilEnter };

export type Transition = {
  leave: (nextHref?: string) => Promise<unknown> | gsap.core.Animation;
  enter: () => Promise<unknown> | gsap.core.Animation;
};

let seedCounter = 2;
let activeVeilAnim: gsap.core.Animation | null = null;

function killActiveVeilAnim() {
  if (activeVeilAnim) {
    activeVeilAnim.kill();
    activeVeilAnim = null;
  }
  gsap.killTweensOf(veilState);
}

function resetRecedeSurface() {
  if (typeof document === "undefined") return;
  const sheet = document.querySelector<HTMLElement>(".page-sheet");
  const dim = document.getElementById("veil-recede-dim");
  if (sheet) {
    gsap.killTweensOf(sheet);
    gsap.set(sheet, { clearProps: "transform,transformOrigin" });
  }
  if (dim) {
    gsap.killTweensOf(dim);
    gsap.set(dim, { opacity: 0 });
  }
}

export function resetVeilSurface() {
  if (!isBootBusy()) {
    killActiveVeilAnim();
    veilState.active = false;
    veilState.uTop = -0.12;
    veilState.uBot = 1.12;
    if (typeof document !== "undefined") {
      delete document.documentElement.dataset.veilNav;
    }
    resetRecedeSurface();
    syncVeilDom();
  }
}

let current: Transition = {
  leave: (nextHref) => {
    if (isBootBusy()) return Promise.resolve();
    killActiveVeilAnim();
    document.documentElement.dataset.veilNav = "true";
    setVeilMode("nav");
    seedCounter += 1.37;
    veilState.seed = seedCounter;
    veilState.uTop = 1.08;
    veilState.uBot = -0.08;
    veilState.active = true;
    syncVeilDom();

    const sheet = document.querySelector<HTMLElement>(".page-sheet");
    const dim = document.getElementById("veil-recede-dim");

    if (sheet) {
      gsap.killTweensOf(sheet);
      gsap.to(sheet, {
        scale: 0.965,
        y: 10,
        transformOrigin: `50% ${window.innerHeight / 2 - sheet.getBoundingClientRect().top}px`,
        duration: VEIL_TIMINGS.navCoverDuration * 0.94,
        ease: "power2.inOut",
      });
    }
    if (dim) {
      gsap.killTweensOf(dim);
      gsap.fromTo(
        dim,
        { opacity: 0 },
        {
          opacity: 0.5,
          duration: VEIL_TIMINGS.navCoverDuration * 0.92,
          ease: "power2.inOut",
        }
      );
    }

    let dispatched = false;
    const tw = gsap.to(veilState, {
      uTop: -0.08,
      duration: VEIL_TIMINGS.navCoverDuration,
      ease: "expo.inOut",
      onUpdate: () => {
        syncVeilDom();
        if (!dispatched && veilState.uTop <= 0.14) {
          dispatched = true;
          window.dispatchEvent(
            new CustomEvent("rh:route-cover", { detail: { href: nextHref } })
          );
        }
      },
      onComplete: () => {
        if (activeVeilAnim === tw) activeVeilAnim = null;
      },
    });
    activeVeilAnim = tw;
    return tw;
  },
  enter: () => {
    if (isBootBusy()) return Promise.resolve();
    killActiveVeilAnim();
    document.documentElement.dataset.veilNav = "true";
    setVeilMode("nav");
    veilState.uTop = -0.08;
    veilState.uBot = -0.08;
    veilState.active = true;
    syncVeilDom();
    resetRecedeSurface();

    let dispatched = false;
    const tl = gsap.timeline();
    activeVeilAnim = tl;
    tl.to(veilState, {
      uBot: 1.08,
      duration: VEIL_TIMINGS.navUncoverDuration,
      ease: "expo.inOut",
      onUpdate: () => {
        syncVeilDom();
        if (
          !dispatched &&
          veilState.uBot >= VEIL_TIMINGS.revealThreshold
        ) {
          dispatched = true;
          window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
        }
      },
    }).add(() => {
      if (activeVeilAnim === tl) activeVeilAnim = null;
      veilState.active = false;
      delete document.documentElement.dataset.veilNav;
      resetRecedeSurface();
      syncVeilDom();
      if (!dispatched) {
        window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
      }
    });
    return tl;
  },
};

const reduced: Transition = {
  leave: (nextHref) => {
    window.dispatchEvent(
      new CustomEvent("rh:route-cover", { detail: { href: nextHref } })
    );
    return Promise.resolve();
  },
  enter: () => {
    if (!isBootBusy()) {
      veilState.active = false;
      delete document.documentElement.dataset.veilNav;
      resetRecedeSurface();
      syncVeilDom();
      window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
    }
    return Promise.resolve();
  },
};

export const setTransition = (t: Transition) => {
  current = t;
};

const pick = () => (prefersReducedMotion() ? reduced : current);

export const playLeave = (nextHref?: string) =>
  Promise.resolve(pick().leave(nextHref));
export const playEnter = () => {
  if (consumeSkipVeilEnter()) {
    if (!isBootBusy()) {
      veilState.active = false;
      delete document.documentElement.dataset.veilNav;
      resetRecedeSurface();
      syncVeilDom();
      window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
    }
    return Promise.resolve();
  }
  return Promise.resolve(pick().enter());
};
