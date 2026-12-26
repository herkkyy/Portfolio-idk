"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { createEmblemRenderer } from "./emblemRenderer";

type Studio = ReturnType<typeof createEmblemRenderer>;

export function RecordEmblem({ rack, active }: {
  rack: RefObject<HTMLDivElement | null>;
  active: number;
}) {
  const select = useRef<(index: number) => void>(() => {});

  useEffect(() => {
    const shelf = rack.current;
    if (!shelf) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    let studio: Studio | undefined;
    let context: WebGL2RenderingContext | null = null;
    let target: HTMLElement | null = null;
    let alive = true;
    let loading = false;
    let frame = 0;
    let x = 0, y = 0, tx = 0, ty = 0;
    let lastTime = 0;
    let request: AbortController | undefined;
    const sources = new Map<string, string>();

    function draw(time: number) {
      frame = 0;
      if (!target || !studio || document.hidden || reduce.matches || context?.isContextLost()) return;
      const weight = 1 - Math.exp(-Math.min(50, time - lastTime) / 95);
      lastTime = time;
      x += (tx - x) * weight;
      y += (ty - y) * weight;
      studio.render(x, y);
      if (canvas.parentElement !== target) target.appendChild(canvas);
      if (Math.abs(x - tx) + Math.abs(y - ty) > 0.002) wake();
    }

    function wake() {
      if (!frame && !document.hidden && !reduce.matches) frame = requestAnimationFrame(draw);
    }

    function resize() {
      if (!target || !studio) return;
      studio.resize(Math.min(480, Math.ceil(target.offsetWidth * Math.min(devicePixelRatio * 1.5, 3))));
      wake();
    }

    const observer = new ResizeObserver(resize);

    async function show(host: HTMLElement) {
      request?.abort();
      const ctrl = new AbortController();
      request = ctrl;
      const id = host.dataset.recordEmblem;
      if (!id || !studio) return;
      try {
        let svg = sources.get(id);
        if (!svg) {
          const response = await fetch(`/media/dossiers/emblems/${id}.svg`, { signal: ctrl.signal });
          if (!response.ok) return;
          svg = await response.text();
          if (ctrl.signal.aborted) return;
          sources.set(id, svg);
        }
        studio.setModel(id, svg);
        target = host;
        observer.disconnect();
        observer.observe(host);
        resize();
      } catch {
        // The static export stays visible if a model is missing or invalid.
        if (!ctrl.signal.aborted) canvas.remove();
      }
    }

    let index = 0;
    function update() {
      const host = shelf?.children[index]?.querySelector<HTMLElement>("[data-record-emblem]");
      if (reduce.matches || !host) {
        request?.abort();
        canvas.remove();
        return;
      }
      if (studio) {
        void show(host);
      } else if (!loading) {
        loading = true;
        context = canvas.getContext("webgl2", {
          alpha: true, antialias: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true,
        });
        if (!context) return;
        void import("./emblemRenderer").then(({ createEmblemRenderer }) => {
          if (!alive || !context) return;
          studio = createEmblemRenderer(context);
          update();
        }).catch(() => canvas.remove());
      }
    }

    select.current = (next) => {
      index = next;
      x = y = tx = ty = 0;
      canvas.remove();
      target = null;
      update();
    };

    function move(event: PointerEvent) {
      if (!target || event.pointerType === "touch" || reduce.matches) return;
      const box = target.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (event.clientX - box.left) / box.width - 0.5));
      ty = Math.max(-1, Math.min(1, (event.clientY - box.top) / box.height - 0.5));
      wake();
    }
    function rest() { tx = ty = 0; wake(); }
    function lost(event: Event) { event.preventDefault(); canvas.remove(); }
    function focus() { tx = 0.45; wake(); }

    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", wake);
    shelf.addEventListener("pointermove", move);
    shelf.addEventListener("pointerleave", rest);
    shelf.addEventListener("focusin", focus);
    shelf.addEventListener("focusout", rest);
    document.addEventListener("visibilitychange", wake);
    reduce.addEventListener("change", update);
    return () => {
      alive = false;
      request?.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", wake);
      shelf.removeEventListener("pointermove", move);
      shelf.removeEventListener("pointerleave", rest);
      shelf.removeEventListener("focusin", focus);
      shelf.removeEventListener("focusout", rest);
      document.removeEventListener("visibilitychange", wake);
      reduce.removeEventListener("change", update);
      canvas.remove();
      studio?.dispose();
    };
  }, [rack]);

  useEffect(() => select.current(active), [active]);

  return null;
}
