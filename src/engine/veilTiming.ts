export const BOOT_STEPS = [0, 5, 9, 17, 27, 39, 52, 64, 78, 89, 100] as const;

export interface BootClimbHop {
  to: number;
  delay: number;
  duration: number;
}

export const BOOT_CLIMB_HOPS: ReadonlyArray<BootClimbHop> = [
  { to: 9, delay: .26, duration: .32 },
  { to: 27, delay: .085, duration: .39 },
  { to: 52, delay: .103, duration: .46 },
  { to: 78, delay: .122, duration: .53 },
];

export const VEIL_TIMINGS = {
  bootLiftDuration: 1.28,
  repeatBootLiftDuration: 1.12,
  navCoverDuration: .94,
  navUncoverDuration: .94,
  navRevealAt: 0.4,
  revealThreshold: 0.48,
} as const;

export function computeBootClimbOffsetPx(
  percent: number,
  viewportHeight: number,
  counterHeight: number,
  insetPx = 24
): number {
  const travel = Math.max(0, viewportHeight - counterHeight - insetPx * 2);
  const clamped = Math.max(0, Math.min(100, percent));
  if (travel === 0 || clamped === 0) return 0;
  return -travel * (clamped / 100);
}

export function computeBootStripIndex(percent: number): number {
  const clamped = Math.max(0, Math.min(100, percent));
  let idx = 0;
  for (let i = 0; i < BOOT_STEPS.length; i++) {
    if (BOOT_STEPS[i] <= clamped) {
      idx = i;
    } else {
      break;
    }
  }
  return idx;
}

export function computeBootStripProgress(percent: number): number {
  const clamped = Math.max(0, Math.min(100, percent));
  for (let i = 0; i < BOOT_STEPS.length - 1; i++) {
    const a = BOOT_STEPS[i];
    const b = BOOT_STEPS[i + 1];
    if (clamped >= a && clamped <= b) {
      const span = Math.max(1, b - a);
      return i + (clamped - a) / span;
    }
  }
  return BOOT_STEPS.length - 1;
}

let navEpoch = 0;

export function beginNavEpoch(): number {
  navEpoch += 1;
  return navEpoch;
}

export function cancelNavEpochOnPop(): void {
  navEpoch += 1;
}

export function isNavEpochCurrent(token: number): boolean {
  return token > 0 && token === navEpoch;
}
