import { gsap } from "gsap";
import { prefersReducedMotion } from "./env";
import {
  setBootBusy,
  setVeilMode,
  syncVeilDom,
  veilState,
  waitVeilReady,
} from "./veil";
import { BOOT_CLIMB_HOPS, VEIL_TIMINGS } from "./veilTiming";
import { veilCounter } from "./veilCounter";
import { waitForFrameRun, waitForSurface } from "./frameReady";

function fullBoot() {
  try {
    sessionStorage.setItem("rh:veil-seen", "1");
  } catch {
    // Storage can be disabled in private browsing.
  }
  return !!document.documentElement.dataset.bootLock;
}

export async function runLoader(): Promise<void> {
  const root = document.getElementById("veil");
  if (!root) {
    document.documentElement.classList.add("is-loaded", "is-veil-done");
    window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
    window.dispatchEvent(new CustomEvent("rh:veil-done"));
    return;
  }

  const cover = document.querySelector<HTMLElement>("[data-portfolio-cover]");
  const full = fullBoot();
  if (cover && full) cover.dataset.firstVisit = "true";
  if (cover || prefersReducedMotion()) {
    veilState.uTop = -0.12;
    veilState.uBot = 1.12;
    veilState.active = false;
    syncVeilDom();
    setVeilMode("nav");
    const bootLayer = root.querySelector<HTMLElement>("[data-veil-boot]");
    if (bootLayer) bootLayer.hidden = true;
    document.documentElement.classList.add("is-loaded", "is-veil-done");
    window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
    window.dispatchEvent(new CustomEvent("rh:veil-done"));
    return;
  }

  setBootBusy(true);
  setVeilMode("boot");
  veilState.seed = 1.7;
  veilState.uTop = -0.1;
  veilState.uBot = -0.08;
  veilState.active = true;
  syncVeilDom();

  const bootLayer = root.querySelector<HTMLElement>("[data-veil-boot]");
  if (bootLayer) bootLayer.hidden = !full;
  const assets = Promise.all([waitVeilReady(900), waitForSurface(full ? 3500 : 900, full)]);
  let counter: ReturnType<typeof veilCounter> | undefined;
  if (full) {
    root.dataset.fullBoot = "true";
    counter = veilCounter(root);
    const { value, update } = counter;
    const climb = gsap.timeline();
    for (const hop of BOOT_CLIMB_HOPS) {
      climb.to(value, {
        pct: hop.to, delay: hop.delay, duration: hop.duration,
        ease: "power1.inOut", onUpdate: update,
      });
    }
    await Promise.all([climb.then(), assets]);
    await waitForFrameRun();
    await gsap.timeline()
      .to(value, { pct: 100, duration: .62, ease: "power2.out", onUpdate: update })
      .to({}, { duration: .18 }).then();
  } else {
    await assets;
  }

  let revealedDispatched = false;
  await new Promise<void>((resolve) => {
    const tl = gsap.timeline({
      onComplete: () => resolve(),
    });

    if (counter) {
      tl.to(
        counter.word,
        {
          yPercent: -120,
          autoAlpha: 0,
          duration: 0.44,
          ease: "power2.in",
        },
        0
      );
      tl.to(
        counter.travel,
        {
          y: "-=140",
          autoAlpha: 0,
          duration: 0.48,
          ease: "power2.in",
        },
        0.03
      );
    }

    tl.to(
      veilState,
      {
        uBot: 1.08,
        duration: full ? VEIL_TIMINGS.bootLiftDuration : VEIL_TIMINGS.repeatBootLiftDuration,
        ease: "expo.inOut",
        onUpdate: () => {
          syncVeilDom();
          if (
            !revealedDispatched &&
            veilState.uBot >= VEIL_TIMINGS.revealThreshold
          ) {
            revealedDispatched = true;
            document.documentElement.classList.add("is-loaded");
            window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
          }
        },
      },
      full ? 0.06 : 0
    );
  });

  delete root.dataset.fullBoot;
  if (bootLayer) bootLayer.hidden = true;
  veilState.active = false;
  setBootBusy(false);
  syncVeilDom();
  setVeilMode("nav");
  if (!revealedDispatched) {
    document.documentElement.classList.add("is-loaded");
    window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
  }
  document.documentElement.classList.add("is-veil-done");
  window.dispatchEvent(new CustomEvent("rh:veil-done"));
}
