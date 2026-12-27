"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { createEmblemRenderer } from "./emblemRenderer";

type Studio = ReturnType<typeof createEmblemRenderer>;
type Selection = { index: number; spin: boolean } | null;
const turnMs = 1080;

export function RecordEmblem({ rack, selection }: {
  rack: RefObject<HTMLDivElement | null>;
  selection: Selection;
}) {
  const select = useRef<(next: Selection) => void>(() => {});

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
    let index: number | null = null;
    let spin = false;
    let started: number | null = null;
    let request: AbortController | undefined;
    const sources = new Map<string, string>();

    function draw(time: number) {
      frame = 0;
      if (!target || !studio || document.hidden || reduce.matches || context?.isContextLost()) return;
      if (spin && started === null) {
        canvas.dataset.spinning = "true";
        started = time;
      }
      const t = started === null ? 1 : Math.min(1, (time - started) / turnMs);
      const turn = 1 - (1 - t) ** 3 * (1 + 3 * t);
      studio.render(turn * Math.PI * 2);
      if (canvas.parentElement !== target) target.appendChild(canvas);
      if (t < 1) wake();
      else if (spin) {
        spin = false;
        started = null;
        delete canvas.dataset.spinning;
      }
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

    function update() {
      if (index === null || document.hidden || reduce.matches || context?.isContextLost()) return;
      const host = shelf?.children[index]?.querySelector<HTMLElement>("[data-record-emblem]");
      if (!host) return;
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

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      spin = false;
      started = null;
      request?.abort();
      observer.disconnect();
      delete canvas.dataset.spinning;
      canvas.remove();
      target = null;
    }

    select.current = (next) => {
      reset();
      index = next?.index ?? null;
      spin = Boolean(next?.spin && !document.hidden && !reduce.matches);
      update();
    };

    function refresh() {
      reset();
      update();
    }
    function lost(event: Event) { event.preventDefault(); reset(); }

    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", refresh);
    document.addEventListener("visibilitychange", refresh);
    reduce.addEventListener("change", refresh);
    return () => {
      alive = false;
      reset();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", refresh);
      document.removeEventListener("visibilitychange", refresh);
      reduce.removeEventListener("change", refresh);
      studio?.dispose();
    };
  }, [rack]);

  useEffect(() => select.current(selection), [selection]);

  return null;
}
