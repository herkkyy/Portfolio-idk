import { gsap } from "gsap";
import { computeBootClimbOffsetPx, computeBootStripProgress } from "./veilTiming";

export function veilCounter(root: HTMLElement) {
  const layer = root.querySelector<HTMLElement>("[data-veil-boot]")!;
  const word = root.querySelector<HTMLElement>("[data-veil-word]")!;
  const travel = root.querySelector<HTMLElement>("[data-veil-travel]")!;
  const strip = root.querySelector<HTMLElement>("[data-veil-strip]")!;
  layer.hidden = false;
  gsap.set(word, { yPercent: 0, autoAlpha: 1 });
  gsap.set(travel, { y: 0, autoAlpha: 1 });
  const height = travel.offsetHeight || 92;
  const move = gsap.quickSetter(travel, "y", "px");
  const value = { pct: 0 };
  function update() {
    const position = computeBootStripProgress(value.pct);
    strip.style.transform = `translate3d(0, ${-position.toFixed(4)}em, 0)`;
    move(computeBootClimbOffsetPx(value.pct, innerHeight, height, 24));
  }
  update();
  return { value, update, word, travel, layer };
}

// A normal page swap never starts the odometer.
export function pendingCounter(root: HTMLElement) {
  let meter: ReturnType<typeof veilCounter> | undefined;
  let animation: gsap.core.Animation | undefined;
  const delay = window.setTimeout(() => {
    root.dataset.delayed = "true";
    meter = veilCounter(root);
    animation = gsap.to(meter.value, { pct: 78, duration: 3, ease: "power2.out", onUpdate: meter.update });
  }, 500);

  function cancel() {
    clearTimeout(delay);
    animation?.kill();
    delete root.dataset.delayed;
    if (meter) meter.layer.hidden = true;
  }
  async function finish() {
    clearTimeout(delay);
    if (!meter) return;
    animation?.kill();
    const { value, update, word, travel } = meter;
    await new Promise<void>(resolve => {
      animation = gsap.timeline({ onComplete: resolve, onInterrupt: resolve })
        .to(value, { pct: 100, duration: .45, ease: "power2.out", onUpdate: update })
        .to([word, travel], { autoAlpha: 0, duration: .16 });
    });
  }
  return { finish, cancel };
}
