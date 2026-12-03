import { gsap } from "gsap";
import { prefersReducedMotion } from "./env";
import {
  BOOT_STEPS,
  setBootBusy,
  setVeilMode,
  syncVeilDom,
  veilState,
} from "./veil";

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
    document.documentElement.classList.add("is-loaded");
    window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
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
    document.documentElement.classList.add("is-loaded");
    window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
    return;
  }

  setBootBusy(true);
  setVeilMode("boot");
  veilState.seed = 1.7;
  veilState.uTop = -0.12;
  veilState.uBot = -0.12;
  veilState.active = true;
  syncVeilDom();

  const strip = root.querySelector<HTMLElement>("[data-veil-strip]");
  const blurFe = document.getElementById("boot-odo-fe");
  const outNodes = root.querySelectorAll<HTMLElement>("[data-veil-out]");
  const bootLayer = root.querySelector<HTMLElement>("[data-veil-boot]");

  const assetsReady = Promise.race([
    Promise.allSettled(criticalAssets()),
    new Promise((r) => setTimeout(r, 2200)),
  ]);

  if (strip) {
    strip.style.transform = "translate3d(0, 0%, 0)";
    if (blurFe) strip.style.filter = "url(#boot-odo-blur)";
  }

  // Discrete smooth odometer snaps through [0, 5, 9, 17, 27, 39, 52, 64, 78, 89, 100]
  await Promise.all([
    assetsReady,
    new Promise<void>((resolve) => {
      const odoTl = gsap.timeline({
        onComplete: () => {
          if (blurFe) blurFe.setAttribute("stdDeviation", "0 0");
          if (strip) strip.style.filter = "none";
          resolve();
        },
      });

      const pos = { y: 0, blur: 0 };
      for (let i = 1; i < BOOT_STEPS.length; i++) {
        const targetPct = -(i / BOOT_STEPS.length) * 100;
        const at = (i - 1) * 0.135;
        odoTl.to(
          pos,
          {
            y: targetPct,
            duration: 0.125,
            ease: "expo.out",
            onStart: () => {
              if (blurFe) blurFe.setAttribute("stdDeviation", "0 3.2");
            },
            onUpdate: () => {
              if (strip) strip.style.transform = `translate3d(0, ${pos.y}%, 0)`;
            },
            onComplete: () => {
              if (blurFe) blurFe.setAttribute("stdDeviation", "0 0");
            },
          },
          at
        );
      }
      odoTl.to({}, { duration: 0.16 });
    }),
  ]);

  let revealedDispatched = false;
  await new Promise<void>((resolve) => {
    const tl = gsap.timeline({
      onComplete: () => resolve(),
    });

    tl.to(
      outNodes,
      {
        y: -28,
        autoAlpha: 0,
        duration: 0.32,
        stagger: 0.04,
        ease: "power2.in",
      },
      0.04
    );

    tl.to(
      veilState,
      {
        uBot: 1.12,
        duration: 1.14,
        ease: "expo.inOut",
        onUpdate: () => {
          syncVeilDom();
          if (!revealedDispatched && veilState.uBot >= 0.45) {
            revealedDispatched = true;
            document.documentElement.classList.add("is-loaded");
            window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
          }
        },
      },
      0.18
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
}
