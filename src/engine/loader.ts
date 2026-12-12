import { gsap } from "gsap";
import { prefersReducedMotion } from "./env";
import {
  BOOT_STEPS,
  setBootBusy,
  setVeilMode,
  syncVeilDom,
  veilState,
  waitVeilReady,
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

  const curSlot = root.querySelector<HTMLElement>("[data-veil-cur]");
  const nextSlot = root.querySelector<HTMLElement>("[data-veil-next]");
  const outNodes = root.querySelectorAll<HTMLElement>("[data-veil-out]");
  const bootLayer = root.querySelector<HTMLElement>("[data-veil-boot]");

  const assetsReady = Promise.race([
    Promise.allSettled(criticalAssets()),
    new Promise((r) => setTimeout(r, 2000)),
  ]);

  if (curSlot && nextSlot) {
    gsap.set(curSlot, { yPercent: 0, opacity: 1 });
    gsap.set(nextSlot, { yPercent: 105, opacity: 0 });
  }

  // Wait briefly for the veil WebGL shader to finish compiling before stepping digits
  await waitVeilReady(900);
  await new Promise<void>((r) => requestAnimationFrame(() => r()));

  // Smooth non-skippable Carter odometer stepping cleanly through 0 -> 100
  await Promise.all([
    assetsReady,
    new Promise<void>((resolve) => {
      const odoTl = gsap.timeline({
        onComplete: () => resolve(),
      });

      for (let i = 1; i < BOOT_STEPS.length; i++) {
        const curVal = String(BOOT_STEPS[i - 1]);
        const nextVal = String(BOOT_STEPS[i]);
        const at = (i - 1) * 0.118;

        odoTl
          .add(() => {
            if (!curSlot || !nextSlot) return;
            curSlot.textContent = curVal;
            nextSlot.textContent = nextVal;
            gsap.set(curSlot, { yPercent: 0, opacity: 1 });
            gsap.set(nextSlot, { yPercent: 105, opacity: 0.35 });
          }, at)
          .to(
            curSlot,
            { yPercent: -105, opacity: 0, duration: 0.105, ease: "expo.inOut" },
            at
          )
          .to(
            nextSlot,
            { yPercent: 0, opacity: 1, duration: 0.105, ease: "expo.out" },
            at
          );
      }
      odoTl.add(() => {
        if (curSlot && nextSlot) {
          curSlot.textContent = "100";
          gsap.set(curSlot, { yPercent: 0, opacity: 1 });
          gsap.set(nextSlot, { yPercent: 105, opacity: 0 });
        }
      }, (BOOT_STEPS.length - 1) * 0.118);
      odoTl.to({}, { duration: 0.06 });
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
        y: -26,
        autoAlpha: 0,
        duration: 0.26,
        stagger: 0.035,
        ease: "power2.in",
      },
      0
    );

    tl.to(
      veilState,
      {
        uBot: 1.08,
        duration: 0.88,
        ease: "power2.inOut",
        onUpdate: () => {
          syncVeilDom();
          if (!revealedDispatched && veilState.uBot >= 0.42) {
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
