import { gsap } from "gsap";
import { prefersReducedMotion } from "./env";
import { BOOT_STEPS, setVeilMode, syncVeilDom, veilState } from "./veil";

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
    veilState.uTop = -0.08;
    veilState.uBot = 1.08;
    veilState.active = false;
    syncVeilDom();
    setVeilMode("nav");
    const bootLayer = root.querySelector<HTMLElement>("[data-veil-boot]");
    if (bootLayer) bootLayer.hidden = true;
    document.documentElement.classList.add("is-loaded");
    window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
    return;
  }

  setVeilMode("boot");
  veilState.seed = 1.7;
  veilState.uTop = -0.08;
  veilState.uBot = -0.08;
  veilState.active = true;
  syncVeilDom();

  const strip = root.querySelector<HTMLElement>("[data-veil-strip]");
  const outNodes = root.querySelectorAll<HTMLElement>("[data-veil-out]");
  const bootLayer = root.querySelector<HTMLElement>("[data-veil-boot]");

  // Wait for fonts and hero image in parallel with the smooth non-skippable Carter odometer climb
  const assetsReady = Promise.race([
    Promise.allSettled(criticalAssets()),
    new Promise((r) => setTimeout(r, 2200)),
  ]);

  const stepCount = BOOT_STEPS.length - 1;
  const playhead = { idx: 0 };

  if (strip) {
    gsap.set(strip, { yPercent: 0 });
  }

  await Promise.all([
    assetsReady,
    new Promise<void>((resolve) => {
      gsap.to(playhead, {
        idx: stepCount,
        duration: 1.42,
        ease: "power2.inOut",
        onUpdate: () => {
          if (!strip) return;
          const pct = -(playhead.idx / BOOT_STEPS.length) * 100;
          strip.style.transform = `translate3d(0, ${pct}%, 0)`;
        },
        onComplete: () => resolve(),
      });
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
        duration: 0.34,
        stagger: 0.04,
        ease: "power2.in",
      },
      0.06
    );

    tl.to(
      veilState,
      {
        uBot: 1.08,
        duration: 1.08,
        ease: "expo.inOut",
        onUpdate: () => {
          syncVeilDom();
          if (!revealedDispatched && veilState.uBot >= 0.38) {
            revealedDispatched = true;
            document.documentElement.classList.add("is-loaded");
            window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
          }
        },
      },
      0.16
    );
  });

  if (bootLayer) bootLayer.hidden = true;
  veilState.active = false;
  syncVeilDom();
  setVeilMode("nav");
  if (!revealedDispatched) {
    document.documentElement.classList.add("is-loaded");
    window.dispatchEvent(new CustomEvent("rh:veil-reveal"));
  }
}
