import { gsap } from "gsap";
import { prefersReducedMotion } from "./env";
import { isBootBusy, setVeilMode, syncVeilDom, veilState } from "./veil";
import { consumeSkipVeilEnter, skipNextVeilEnter } from "./veilBypass";
import { VEIL_TIMINGS } from "./veilTiming";
import { pendingCounter } from "./veilCounter";
import { waitForSurface } from "./frameReady";

export { skipNextVeilEnter };

export type Transition = {
  leave: (nextHref?: string) => Promise<unknown> | gsap.core.Animation;
  enter: () => Promise<unknown> | gsap.core.Animation;
};

let seedCounter = 2;
let activeVeilAnim: gsap.core.Animation | null = null;
let pending: ReturnType<typeof pendingCounter> | undefined;

function killActiveVeilAnim() {
  pending?.cancel();
  pending = undefined;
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
    veilState.navRevealed = false;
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
        scale: 0.96,
        y: 10,
        transformOrigin: `50% ${window.innerHeight / 2 - sheet.getBoundingClientRect().top}px`,
        duration: VEIL_TIMINGS.navCoverDuration,
        ease: "power1.inOut",
      });
    }
    if (dim) {
      gsap.killTweensOf(dim);
      gsap.fromTo(
        dim,
        { opacity: 0 },
        {
          opacity: 0.55,
          duration: VEIL_TIMINGS.navCoverDuration * 0.7,
          ease: "power2.inOut",
        }
      );
    }

    let dispatched = false;
    const tw = gsap.to(veilState, {
      uTop: -0.08,
      duration: VEIL_TIMINGS.navCoverDuration,
      ease: "power1.inOut",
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
        const root = document.getElementById("veil");
        if (root) pending = pendingCounter(root);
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

    veilState.navRevealed = false;
    const tl = gsap.timeline();
    activeVeilAnim = tl;
    tl.to(veilState, {
      uBot: 1.08,
      duration: VEIL_TIMINGS.navUncoverDuration,
      ease: "power1.inOut",
      onUpdate: () => {
        syncVeilDom();
        if (!veilState.navRevealed && tl.progress() >= VEIL_TIMINGS.navRevealAt) {
          veilState.navRevealed = true;
          window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
        }
      },
    }).add(() => {
      if (activeVeilAnim === tl) activeVeilAnim = null;
      veilState.active = false;
      delete document.documentElement.dataset.veilNav;
      resetRecedeSurface();
      syncVeilDom();
      if (!veilState.navRevealed) {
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
export const playEnter = async () => {
  if (consumeSkipVeilEnter()) {
    if (!isBootBusy()) {
      killActiveVeilAnim();
      veilState.active = false;
      delete document.documentElement.dataset.veilNav;
      resetRecedeSurface();
      syncVeilDom();
      window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
    }
    return Promise.resolve();
  }
  const hold = pending;
  if (hold) {
    if (!prefersReducedMotion()) {
      await waitForSurface(1800);
      if (pending !== hold) return;
      await hold.finish();
      if (pending !== hold) return;
    }
    hold.cancel();
    pending = undefined;
  }
  return Promise.resolve(pick().enter());
};
