import { useLayoutEffect, useRef, type RefObject } from "react";
import { prefersReducedMotion } from "@/engine/env";

export function canBrowse(event?: KeyboardEvent) {
  if (event?.defaultPrevented || event?.altKey || event?.ctrlKey || event?.metaKey) return false;
  if (event?.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable=true]")) return false;
  return !document.documentElement.dataset.veilNav && !document.querySelector('[role="dialog"]:not([hidden])');
}

const mediaSelector = ".wheel-card.is-center [data-work-media], [data-preview] [data-work-media], [data-work-current] [data-work-media]";

export function useWorkTransition(root: RefObject<HTMLElement | null>, mode: string) {
  const start = useRef<DOMRect | null>(null);

  useLayoutEffect(() => {
    const from = start.current;
    start.current = null;
    const stage = root.current;
    if (!stage || !from || prefersReducedMotion()) return;
    const media = stage.querySelector<HTMLElement>(mediaSelector);
    if (!media) return;
    const to = media.getBoundingClientRect();
    if (!to.width || !to.height || !from.width || !from.height) return;
    const ease = "cubic-bezier(.2,.8,.16,1)";
    const dx = from.left + from.width / 2 - to.left - to.width / 2;
    const dy = from.top + from.height / 2 - to.top - to.height / 2;

    const flight = media.animate([
      { transform: `translate(${dx}px,${dy}px) scale(${from.width / to.width},${from.height / to.height})` },
      { transform: "none" },
    ], { duration: 680, easing: ease });

    const neighbors = stage.querySelectorAll<HTMLElement>(
      ".wheel-card:not(.is-center), .wheel-center, .wheel-emblem, [data-work-face]:not([hidden]) > span"
    );
    const entries: Animation[] = [flight];
    for (const node of neighbors) {
      if (node.contains(media)) continue;
      const rect = node.getBoundingClientRect();
      const row = (rect.top + rect.height / 2 - innerHeight / 2) / innerHeight;
      const distance = Math.abs(row);
      const x = mode === "list" ? -40 : (rect.left + rect.width / 2 - innerWidth / 2) * 0.12;
      entries.push(node.animate([
        { opacity: 0, translate: `${x}px ${row * 90}px` },
        { opacity: getComputedStyle(node).opacity, translate: "0 0" },
      ], { duration: 535, delay: Math.min(150, distance * 275), easing: ease, fill: "backwards" }));
    }

    return () => entries.forEach((animation) => animation.cancel());
  }, [mode, root]);

  return () => {
    // Reading the live rectangle before cleanup also handles a second switch mid-flight.
    start.current = root.current?.querySelector(mediaSelector)?.getBoundingClientRect() ?? null;
  };
}
