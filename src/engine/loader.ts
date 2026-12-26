import { gsap } from "gsap";
import { prefersReducedMotion } from "./env";
import {
  setBootBusy,
  setVeilMode,
  syncVeilDom,
  veilState,
  waitVeilReady,
} from "./veil";
import {
  BOOT_CLIMB_HOPS,
  VEIL_TIMINGS,
  computeBootClimbOffsetPx,
  computeBootStripProgress,
} from "./veilTiming";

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
  const root = document.getElementById("veil");
  if (!root) {
    document.documentElement.classList.add("is-loaded", "is-veil-done");
    window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
    window.dispatchEvent(new CustomEvent("rh:veil-done"));
    return;
  }

  if (prefersReducedMotion()) {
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
  const wordEl = root.querySelector<HTMLElement>("[data-veil-word]");
  const travelEl = root.querySelector<HTMLElement>("[data-veil-travel]");
  const countEl = root.querySelector<HTMLElement>("[data-veil-count]");
  const stripEl = root.querySelector<HTMLElement>("[data-veil-strip]");

  let alreadySeen = false;
  try {
    alreadySeen = sessionStorage.getItem("rh:veil-seen") === "1";
    sessionStorage.setItem("rh:veil-seen", "1");
  } catch {}

  if (alreadySeen) {
    if (bootLayer) bootLayer.hidden = true;
    await Promise.all([
      waitVeilReady(700),
      Promise.race([
        Promise.all(criticalAssets()),
        new Promise((r) => setTimeout(r, 900)),
      ]),
    ]);

    let revealed = false;
    await new Promise<void>((resolve) => {
      gsap.to(veilState, {
        uBot: 1.08,
        duration: VEIL_TIMINGS.repeatBootLiftDuration,
        ease: "expo.inOut",
        onUpdate: () => {
          syncVeilDom();
          if (!revealed && veilState.uBot >= VEIL_TIMINGS.revealThreshold) {
            revealed = true;
            document.documentElement.classList.add("is-loaded");
            window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
          }
        },
        onComplete: () => resolve(),
      });
    });

    veilState.active = false;
    setBootBusy(false);
    syncVeilDom();
    setVeilMode("nav");
    if (!revealed) {
      document.documentElement.classList.add("is-loaded");
      window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
    }
    document.documentElement.classList.add("is-veil-done");
    window.dispatchEvent(new CustomEvent("rh:veil-done"));
    return;
  }

  if (bootLayer) bootLayer.hidden = false;
  if (wordEl) gsap.set(wordEl, { yPercent: 0, autoAlpha: 1 });
  if (travelEl) gsap.set(travelEl, { y: 0, autoAlpha: 1 });
  if (stripEl) stripEl.style.transform = "translate3d(0, 0em, 0)";

  const proxy = { pct: 0 };
  const moveCounter = travelEl ? gsap.quickSetter(travelEl, "y", "px") : null;
  let lastClimbY = 0;

  const syncClimbDom = () => {
    const stripProg = computeBootStripProgress(proxy.pct);
    if (stripEl) {
      stripEl.style.transform = `translate3d(0, ${-stripProg.toFixed(4)}em, 0)`;
    }
    if (travelEl) {
      const counterH = countEl?.offsetHeight || 92;
      lastClimbY = computeBootClimbOffsetPx(
        proxy.pct,
        window.innerHeight,
        counterH,
        24
      );
      moveCounter?.(lastClimbY);
    }
  };

  syncClimbDom();

  await Promise.all([
    waitVeilReady(900),
    Promise.race([
      Promise.all(criticalAssets()),
      new Promise((r) => setTimeout(r, 2400)),
    ]),
    new Promise<void>((resolve) => {
      const odoTl = gsap.timeline({ onComplete: () => resolve() });
      for (const hop of BOOT_CLIMB_HOPS) {
        odoTl.to(proxy, {
          pct: hop.to,
          delay: hop.delay,
          duration: hop.duration,
          ease: "power2.inOut",
          onUpdate: syncClimbDom,
        });
      }
      odoTl.to({}, { duration: 0.1 });
    }),
  ]);

  let revealedDispatched = false;
  await new Promise<void>((resolve) => {
    const tl = gsap.timeline({
      onComplete: () => resolve(),
    });

    if (wordEl) {
      tl.to(
        wordEl,
        {
          yPercent: -120,
          autoAlpha: 0,
          duration: 0.44,
          ease: "power2.in",
        },
        0
      );
    }

    if (travelEl) {
      tl.to(
        travelEl,
        {
          y: lastClimbY - 140,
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
        duration: VEIL_TIMINGS.bootLiftDuration,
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
      0.06
    );
  });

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
