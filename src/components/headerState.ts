export interface HeaderScrollInput {
  scrollY: number;
  prevScrollY: number;
  prevAway: boolean;
  menuOpen: boolean;
  topHover: boolean;
  overlayOpen: boolean;
}

export interface HeaderComputedState {
  scrolled: boolean;
  headerAway: boolean;
  showQuickDock: boolean;
  nextAnchorY: number;
}

export function computeHeaderState(
  input: HeaderScrollInput
): HeaderComputedState {
  const scrollY = Math.max(0, input.scrollY);
  const scrolled = scrollY > 36;

  let headerAway = false;
  let nextAnchorY = scrollY;

  if (!input.menuOpen && !input.topHover && scrollY > 88) {
    const delta = scrollY - input.prevScrollY;
    if (delta > 6) {
      headerAway = true;
      nextAnchorY = scrollY;
    } else if (delta < -6) {
      headerAway = false;
      nextAnchorY = scrollY;
    } else {
      headerAway = input.prevAway;
      nextAnchorY = headerAway
        ? Math.max(input.prevScrollY, scrollY)
        : Math.min(input.prevScrollY, scrollY);
    }
  }

  const showQuickDock = headerAway && !input.menuOpen && !input.overlayOpen;

  return {
    scrolled,
    headerAway,
    showQuickDock,
    nextAnchorY,
  };
}
