import { gsap } from "gsap";
import { prefersReducedMotion } from "./env";
import { isBootBusy, setVeilMode, syncVeilDom, veilState } from "./veil";

export type Transition = {
  leave: (nextHref?: string) => Promise<unknown> | gsap.core.Animation;
  enter: () => Promise<unknown> | gsap.core.Animation;
};

let seedCounter = 2;

let current: Transition = {
  leave: (nextHref) => {
    if (isBootBusy()) return Promise.resolve();
    setVeilMode("nav");
    seedCounter += 1.37;
    veilState.seed = seedCounter;
    veilState.uTop = 1.08;
    veilState.uBot = -0.08;
    veilState.active = true;
    syncVeilDom();

    let dispatched = false;
    return gsap.to(veilState, {
      uTop: -0.08,
      duration: 0.62,
      ease: "power2.inOut",
      onUpdate: () => {
        syncVeilDom();
        if (!dispatched && veilState.uTop <= 0.12) {
          dispatched = true;
          window.dispatchEvent(
            new CustomEvent("rh:route-cover", { detail: { href: nextHref } })
          );
        }
      },
    });
  },
  enter: () => {
    if (isBootBusy()) return Promise.resolve();
    setVeilMode("nav");
    veilState.uTop = -0.08;
    veilState.uBot = -0.08;
    veilState.active = true;
    syncVeilDom();

    let dispatched = false;
    return gsap
      .timeline()
      .to(veilState, {
        uBot: 1.08,
        duration: 0.74,
        ease: "power2.inOut",
        onUpdate: () => {
          syncVeilDom();
          if (!dispatched && veilState.uBot >= 0.42) {
            dispatched = true;
            window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
          }
        },
      })
      .add(() => {
        veilState.active = false;
        syncVeilDom();
        if (!dispatched) {
          window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
        }
      });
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
export const playEnter = () => Promise.resolve(pick().enter());
