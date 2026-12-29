import { useLayoutEffect, useRef, type RefObject } from "react";
import { prefersReducedMotion } from "@/engine/env";

export function canBrowse(event?: KeyboardEvent) {
  if (event?.defaultPrevented || event?.altKey || event?.ctrlKey || event?.metaKey) return false;
  if (event?.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable=true]")) return false;
  return !document.documentElement.dataset.veilNav && !document.querySelector('[role="dialog"]:not([hidden])');
}

export function createWheelCaption(stage: HTMLElement, initial: number) {
  const lines = Array.from(stage.querySelectorAll<HTMLElement>("[data-caption-lag]"), (row) => ({
    items: Array.from(row.children) as HTMLElement[],
    spring: Number(row.dataset.captionLag),
    position: initial,
    velocity: 0,
    heading: row.tagName === "H1",
  }));
  let seated = Math.round(initial);

  return (position: number, target: number, frames: number, reduced: boolean) => {
    let moving = false;
    const stop = Math.round(target);
    for (const line of lines) {
      // Substeps keep the spring stable after a missed frame.
      for (let left = frames; left > 0; left--) {
        const dt = Math.min(left, 1);
        line.velocity += dt * ((position - line.position) * line.spring - line.velocity * .48);
        line.position += line.velocity * dt;
      }
      if (reduced || (Math.abs(position - line.position) < .001 && Math.abs(line.velocity) < .001)) {
        line.position = reduced ? stop : position;
        line.velocity = 0;
      } else {
        moving = true;
      }

      const count = line.items.length;
      const turn = line.position;
      for (const [i, entry] of line.items.entries()) {
        const offset = i - turn + Math.round((turn - i) / count) * count;
        const visible = Math.abs(offset) < 1;
        const visibility = visible ? "visible" : "hidden";
        if (entry.style.visibility !== visibility) entry.style.visibility = visibility;
        if (visible) entry.style.transform = offset ? `translateY(${(offset * 100).toFixed(3)}%)` : "";
        if (!line.heading) continue;
        const landed = Math.abs(turn - stop) < .03 && Math.abs(line.velocity) < .025 && target === stop;
        if (reduced || Math.abs(offset) > .2 || Math.abs(target - turn) > .2) {
          entry.removeAttribute("data-roll");
        } else if (landed && seated !== stop) {
          entry.setAttribute("data-roll", "");
          seated = stop;
        }
      }
    }
    if (reduced) seated = stop;
    return moving;
  };
}

const mediaSelector = ".wheel-card.is-center [data-work-media], [data-preview] [data-work-media], [data-work-current] [data-work-media]";

function captureField(root: HTMLElement) {
  const field = root.querySelector<HTMLElement>("[data-work-field]");
  if (!field || !field.parentElement) return;
  const layer = document.createElement("div");
  layer.className = field.parentElement.className;
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:absolute;inset:0;pointer-events:none";
  const grid = root.classList.contains("work-index--grid");
  const tiles = [];
  for (const face of field.querySelectorAll<HTMLElement>("[data-work-face]:not([hidden])")) {
    if (grid && face.hasAttribute("data-work-current")) continue;
    const rect = face.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight || rect.right < 0 || rect.left > innerWidth) continue;
    const origin = face.parentElement!.getBoundingClientRect();
    const mount = document.createElement("div");
    mount.style.cssText = `position:absolute;left:${origin.left}px;top:${origin.top}px;width:${origin.width}px;height:${origin.height}px;transform-origin:0 0`;
    mount.style.transform = face.style.transform;
    const copy = face.firstElementChild!.cloneNode(true) as HTMLElement;
    copy.querySelector("video")?.remove();
    copy.querySelector("[data-work-media]")?.removeAttribute("data-work-media");
    copy.style.setProperty("--pan", face.style.getPropertyValue("--pan"));
    mount.append(copy);
    layer.append(mount);
    tiles.push({ copy, rect, opacity: Number(getComputedStyle(face).opacity) });
  }
  return { layer, tiles, grid };
}

export function useWorkTransition(root: RefObject<HTMLElement | null>, mode: string) {
  const start = useRef<DOMRect | null>(null);
  const outgoing = useRef<ReturnType<typeof captureField>>(undefined);

  useLayoutEffect(() => {
    const from = start.current;
    const exit = outgoing.current;
    start.current = null;
    outgoing.current = undefined;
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
    if (exit) {
      stage.appendChild(exit.layer);
      for (const { copy, rect, opacity } of exit.tiles) {
        const x = rect.left + rect.width / 2 - innerWidth / 2;
        const y = rect.top + rect.height / 2 - innerHeight / 2;
        const dx = exit.grid ? -x * .65 : 40;
        entries.push(copy.animate([
          { opacity, transform: "none" },
          { opacity: 0, transform: `translate(${dx}px,${-y * .42}px) scale(.88)` },
        ], { duration: 410, delay: 100 * Math.abs(y) / innerHeight, easing: "cubic-bezier(.22,.55,.3,1)", fill: "both" }));
      }
      flight.onfinish = () => exit.layer.remove();
    }
    for (const node of neighbors) {
      if (node.contains(media)) continue;
      const rect = node.getBoundingClientRect();
      const row = (rect.top + rect.height / 2 - innerHeight / 2) / innerHeight;
      const horizontal = rect.left + rect.width / 2 - innerWidth / 2;
      const distance = Math.hypot(row, mode === "grid" ? horizontal / innerWidth : 0);
      if (mode === "list") {
        entries.push(node.animate([
          { transform: "translateY(82%)", opacity: 0 },
          { transform: "translateY(0)", opacity: 1 },
        ], { duration: 590, delay: (exit ? 165 : 0) + distance * 350, easing: ease, fill: "backwards" }));
        continue;
      }
      const x = horizontal * (mode === "grid" ? -.52 : .12);
      const y = row * (mode === "grid" ? -innerHeight * .42 : 90);
      entries.push(node.animate([
        { opacity: 0, translate: `${x}px ${y}px` },
        { opacity: getComputedStyle(node).opacity, translate: "0 0" },
      ], { duration: 555, delay: (exit ? 215 : 0) + Math.min(215, distance * 350), easing: ease, fill: "backwards" }));
    }

    return () => {
      exit?.layer.remove();
      entries.forEach((animation) => animation.cancel());
    };
  }, [mode, root]);

  return () => {
    if (!root.current || prefersReducedMotion()) return;
    outgoing.current = captureField(root.current);
    // Reading the live rectangle before cleanup also handles a second switch mid-flight.
    start.current = root.current.querySelector(mediaSelector)?.getBoundingClientRect() ?? null;
  };
}
