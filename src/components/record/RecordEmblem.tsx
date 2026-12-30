"use client";

import { useEffect, useRef, type RefObject } from "react";
import { gsap } from "gsap";
import { waitForFirstPaint } from "@/engine/frameReady";
import type { createEmblemRenderer } from "./emblemRenderer";

type Studio = ReturnType<typeof createEmblemRenderer>;
const turnSeconds = 8;

// A quick round trip through a reader can reuse the atlas without retaining
// the rack, tile canvases, observers or draw loop of the previous page.
type Atlas = { canvas: HTMLCanvasElement; studio: Studio; key: string; loaded: Set<number> };
let parked: Atlas | undefined;
let expiry: number | undefined;

function discardAtlas() {
  clearTimeout(expiry);
  parked?.studio.dispose();
  parked = undefined;
}

function takeAtlas(key: string) {
  if (!parked) return;
  if (parked.key !== key || parked.studio.isLost()) {
    discardAtlas();
    return;
  }
  clearTimeout(expiry);
  const atlas = parked;
  parked = undefined;
  return atlas;
}

function parkAtlas(atlas: Atlas) {
  discardAtlas();
  parked = atlas;
  expiry = window.setTimeout(discardAtlas, 15000);
}

export function RecordEmblem({ rack, paused }: {
  rack: RefObject<HTMLDivElement | null>;
  paused: boolean;
}) {
  const setPaused = useRef<(value: boolean) => void>(() => {});

  useEffect(() => {
    const shelf = rack.current;
    if (!shelf) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let painted = reduce.matches ? undefined : waitForFirstPaint();
    const request = new AbortController();
    const hosts = Array.from(shelf.querySelectorAll<HTMLElement>("[data-record-emblem]"));
    const ids = [...new Set(hosts.map((host) => host.dataset.recordEmblem!))];
    const key = ids.join("/");
    const cached = reduce.matches ? undefined : takeAtlas(key);
    const atlas = cached?.canvas ?? document.createElement("canvas");
    const covers = hosts.map((host) => {
      const tile = document.createElement("canvas");
      tile.setAttribute("aria-hidden", "true");
      const ctx = tile.getContext("2d");
      return { host, slot: ids.indexOf(host.dataset.recordEmblem!), tile, ctx, inView: false };
    });
    const visible = new Set<number>();
    const loaded = cached?.loaded ?? new Set<number>();
    const requested = new Set(loaded);
    const pending = new Map<number, string>();
    let studio = cached?.studio;
    let loading = false;
    let stopped = false;
    let fallback: Animation[] | undefined;
    let lost = false;
    let elapsed = 0;
    let last = 0;

    function resize() {
      if (!studio || lost) return;
      const width = Math.max(...hosts.map((host) => host.offsetWidth));
      const size = Math.min(288, Math.ceil(width * Math.min(devicePixelRatio * 1.5, 2.25)));
      if (!size) return;
      studio.resize(size);
      for (const { tile, ctx } of covers) {
        if (!ctx || tile.width === size) continue;
        tile.width = tile.height = size;
        ctx.globalCompositeOperation = "copy";
      }
    }

    function draw(time: number, deltaMs: number) {
      if (!studio || lost || stopped || document.hidden || reduce.matches) return;
      elapsed += Math.min(deltaMs, 50) / 1000;
      if (time - last < 0.015) return;
      last = time;
      // SVG extrusion can otherwise block a frame when multiple downloads finish together.
      const next = pending.entries().next().value;
      if (next) {
        const [slot, svg] = next;
        pending.delete(slot);
        try {
          studio.add(slot, ids[slot], svg);
          loaded.add(slot);
        } catch {
          // Keep the static print for an invalid path.
        }
      }
      visible.clear();
      for (const cover of covers) {
        if (cover.inView && loaded.has(cover.slot)) visible.add(cover.slot);
      }
      if (!visible.size) return;
      // A single GPU pass supplies the individual CSS-transformed covers, including both EISD copies.
      studio.render(elapsed * 2 * Math.PI / turnSeconds, visible);
      painted?.();
      painted = undefined;
      const size = atlas.height;
      for (const { host, tile, slot, ctx, inView } of covers) {
        if (!ctx || !inView || !visible.has(slot)) continue;
        ctx.drawImage(atlas, slot * size, 0, size, size, 0, 0, size, size);
        if (tile.parentElement !== host) host.appendChild(tile);
      }
    }

    async function load(slot: number) {
      if (!studio || requested.has(slot)) return;
      requested.add(slot);
      const id = ids[slot];
      try {
        const response = await fetch(`/media/dossiers/emblems/${id}.svg`, { signal: request.signal });
        if (!response.ok) return;
        const svg = await response.text();
        if (request.signal.aborted) return;
        pending.set(slot, svg);
      } catch {
        // A failed SVG leaves that cover's static export in place.
      }
    }

    function flatFallback() {
      painted?.();
      if (request.signal.aborted) return;
      fallback = covers.map(({ host, slot }) =>
        host.querySelector("img")!.animate(
          [{ transform: "rotateY(0)" }, { transform: "rotateY(360deg)" }],
          { duration: turnSeconds * 1000, delay: -slot * 270, iterations: Infinity },
        ),
      );
      refresh();
    }

    function refresh() {
      if (request.signal.aborted) return;
      if (fallback) {
        fallback.forEach((animation, index) => {
          if (reduce.matches) animation.cancel();
          else if (stopped || document.hidden || !covers[index].inView) animation.pause();
          else animation.play();
        });
        return;
      }
      if (reduce.matches || lost) {
        for (const { tile } of covers) tile.remove();
        return;
      }
      if (document.hidden || !covers.some((cover) => cover.inView)) return;
      if (studio) {
        for (const { slot, inView } of covers) if (inView) void load(slot);
      } else if (!loading) {
        loading = true;
        const context = atlas.getContext("webgl2", {
          alpha: true, antialias: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true,
        });
        if (!context) return flatFallback();
        void import("./emblemRenderer").then(({ createEmblemRenderer }) => {
          if (request.signal.aborted) return;
          studio = createEmblemRenderer(context, ids.length);
          resize();
          gsap.ticker.add(draw);
          refresh();
        }).catch(flatFallback);
      }
    }

    function onLoss(event: Event) {
      painted?.();
      event.preventDefault();
      lost = true;
      refresh();
    }
    function onRestore() {
      lost = false;
      resize();
      refresh();
    }

    setPaused.current = (value) => {
      stopped = value;
      if (value) painted?.();
      if (fallback) refresh();
    };
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const cover = covers.find(({ host }) => host === target);
        if (cover) cover.inView = isIntersecting;
      }
      refresh();
    });
    for (const host of hosts) observer.observe(host);
    const sizing = new ResizeObserver(resize);
    sizing.observe(shelf);
    if (studio) {
      resize();
      gsap.ticker.add(draw);
    }
    atlas.addEventListener("webglcontextlost", onLoss);
    atlas.addEventListener("webglcontextrestored", onRestore);
    document.addEventListener("visibilitychange", refresh);
    reduce.addEventListener("change", refresh);
    return () => {
      painted?.();
      request.abort();
      fallback?.forEach((animation) => animation.cancel());
      observer.disconnect();
      sizing.disconnect();
      gsap.ticker.remove(draw);
      atlas.removeEventListener("webglcontextlost", onLoss);
      atlas.removeEventListener("webglcontextrestored", onRestore);
      document.removeEventListener("visibilitychange", refresh);
      reduce.removeEventListener("change", refresh);
      for (const { tile } of covers) tile.remove();
      if (studio && !lost && !document.hidden && !reduce.matches && loaded.size) {
        parkAtlas({ canvas: atlas, studio, key, loaded });
      } else studio?.dispose();
    };
  }, [rack]);

  useEffect(() => setPaused.current(paused), [paused]);

  return null;
}
