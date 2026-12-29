import { VEIL_TIMINGS } from "./veilTiming";

export interface VeilState {
  uTop: number;
  uBot: number;
  seed: number;
  active: boolean;
  navRevealed: boolean;
}

export const veilState: VeilState = {
  uTop: -0.12,
  uBot: -0.12,
  seed: 1.7,
  active: true,
  navRevealed: false,
};

let wakeRenderer: (() => void) | null = null;
let bootBusy = false;
let veilReady = false;
const readyResolvers: Array<() => void> = [];

export const isBootBusy = () => bootBusy;
export const setBootBusy = (v: boolean) => {
  bootBusy = v;
};

export function markVeilReady() {
  if (veilReady) return;
  veilReady = true;
  while (readyResolvers.length) {
    readyResolvers.shift()?.();
  }
}

export function waitVeilReady(timeoutMs = 900): Promise<void> {
  if (veilReady) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const done = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(done, timeoutMs);
    readyResolvers.push(done);
  });
}

export function bindVeilWake(fn: (() => void) | null) {
  wakeRenderer = fn;
}

export function syncVeilDom() {
  const el =
    typeof document !== "undefined" ? document.getElementById("veil") : null;
  if (!el) return;
  const topPct = Math.max(0, Math.min(1, veilState.uTop)) * 100;
  const botPct = Math.max(0, Math.min(1, veilState.uBot)) * 100;
  el.style.setProperty("--veil-top", `${topPct}%`);
  el.style.setProperty("--veil-bot", `${botPct}%`);

  // Guarantee solid backing whenever the veil fully covers the viewport
  const fullyCovered = veilState.uTop <= -0.04 && veilState.uBot <= -0.04;
  el.dataset.covered = fullyCovered && veilState.active ? "true" : "false";

  if (veilState.active) {
    el.hidden = false;
    el.classList.add("is-active");
  } else {
    el.classList.remove("is-active");
    el.hidden = true;
  }
  wakeRenderer?.();
}

export function setVeilMode(mode: "boot" | "nav") {
  const el =
    typeof document !== "undefined" ? document.getElementById("veil") : null;
  if (!el) return;
  el.dataset.veilMode = mode;
}

// Components can mount before boot or between the reveal and end of a lift.
export function onVeilReveal(callback: () => void) {
  let timer: number | undefined;
  const cancel = () => {
    window.clearTimeout(timer);
    window.removeEventListener("rh:veil-reveal", run);
  };
  const run = () => {
    cancel();
    callback();
  };
  if (!veilState.active || veilState.navRevealed || veilState.uBot >= VEIL_TIMINGS.revealThreshold) {
    timer = window.setTimeout(run, 0);
  } else {
    window.addEventListener("rh:veil-reveal", run, { once: true });
    timer = window.setTimeout(run, 6000);
  }
  return cancel;
}
