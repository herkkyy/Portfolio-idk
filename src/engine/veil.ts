export const BOOT_STEPS = [0, 5, 9, 17, 27, 39, 52, 64, 78, 89, 100] as const;

export interface VeilState {
  uTop: number;
  uBot: number;
  seed: number;
  active: boolean;
}

export const veilState: VeilState = {
  uTop: -0.08,
  uBot: -0.08,
  seed: 1.7,
  active: true,
};

let wakeRenderer: (() => void) | null = null;

export function bindVeilWake(fn: (() => void) | null) {
  wakeRenderer = fn;
}

export function syncVeilDom() {
  const el =
    typeof document !== "undefined" ? document.getElementById("veil") : null;
  if (!el) return;
  el.style.setProperty("--veil-top", `${Math.max(0, Math.min(1, veilState.uTop)) * 100}%`);
  el.style.setProperty("--veil-bot", `${Math.max(0, Math.min(1, veilState.uBot)) * 100}%`);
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
