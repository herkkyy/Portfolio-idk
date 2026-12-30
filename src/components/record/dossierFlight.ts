import type { DossierSlug } from "@/data/dossiers";

export const RELAY_TIMINGS = {
  bookDiveLeadMs: 80,
  bookDiveDuration: 0.3,
  sheetRiseDuration: 0.9,
  railStaggerDelay: 0.38,
  sheetDropDuration: 0.55,
  bookRefileDuration: 0.62,
} as const;

export interface DossierRelayState {
  id: number;
  slug: DossierSlug;
  phase: "in" | "back";
  startedAt: number;
}

let activeRelay: DossierRelayState | null = null;
let lastConsumed: DossierRelayState | null = null;
let nextRelayId = 1;
let relaySafetyTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

export interface RecordInfoState {
  pinned: boolean;
  hovered: boolean;
}

export function nextRecordInfoState(
  state: RecordInfoState,
  action: "click" | "hover_on" | "hover_off"
): RecordInfoState {
  if (action === "click") {
    if (state.pinned || state.hovered) {
      return { pinned: false, hovered: false };
    }
    return { pinned: true, hovered: false };
  }
  if (action === "hover_on") {
    return { ...state, hovered: true };
  }
  return { ...state, hovered: false };
}

function notify(): void {
  listeners.forEach((fn) => fn());
}

function armRelaySafety(id: number): void {
  if (relaySafetyTimer !== null) {
    clearTimeout(relaySafetyTimer);
  }
  relaySafetyTimer = setTimeout(() => {
    if (activeRelay && activeRelay.id === id) {
      activeRelay = null;
      relaySafetyTimer = null;
      notify();
    }
  }, 10000);
  if (typeof relaySafetyTimer === "object" && "unref" in relaySafetyTimer) {
    (relaySafetyTimer as { unref?: () => void }).unref?.();
  }
}

export function startDossierRelayIn(slug: DossierSlug): DossierRelayState {
  const id = nextRelayId++;
  lastConsumed = null;
  activeRelay = {
    id,
    slug,
    phase: "in",
    startedAt: Date.now(),
  };
  armRelaySafety(id);
  notify();
  return activeRelay;
}

export function startDossierRelayBack(slug: DossierSlug): DossierRelayState {
  const id = nextRelayId++;
  lastConsumed = null;
  activeRelay = {
    id,
    slug,
    phase: "back",
    startedAt: Date.now(),
  };
  armRelaySafety(id);
  notify();
  return activeRelay;
}

export function getDossierRelay(): DossierRelayState | null {
  return activeRelay;
}

export function clearDossierRelay(): void {
  activeRelay = null;
  lastConsumed = null;
  if (relaySafetyTimer !== null) {
    clearTimeout(relaySafetyTimer);
    relaySafetyTimer = null;
  }
  notify();
}

export function consumeDossierRelay(phase: DossierRelayState["phase"], slug?: string) {
  const relay = activeRelay || lastConsumed;
  if (!relay || relay.phase !== phase || (slug && relay.slug !== slug)) return null;
  if (activeRelay) {
    clearDossierRelay();
    // React Strict Mode remounts the layout effect within the same task.
    lastConsumed = relay;
    queueMicrotask(() => { if (lastConsumed === relay) lastConsumed = null; });
  }
  return relay;
}

export function subscribeDossierRelay(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
