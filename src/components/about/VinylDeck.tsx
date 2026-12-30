"use client";

import { useEffect, useLayoutEffect, useRef, useState, type Ref, type RefObject } from "react";
import type { Playback, Player } from "./vinylScene";
import { waitForFirstPaint } from "@/engine/frameReady";
import styles from "./VinylDeck.module.css";

export function useVinylDeck(music: Playback, hidden: boolean) {
  const [host, attach] = useState<HTMLDivElement | null>(null);
  const player = useRef<Player | null>(null);
  const current = useRef(music);
  useEffect(() => {
    current.current = music;
    player.current?.play(music);
  }, [music]);
  useEffect(() => () => {
    player.current?.dispose();
    player.current = null;
  }, [hidden]);

  useLayoutEffect(() => {
    if (!host || hidden) return;
    return bindDeck(host, player, current);
  }, [host, hidden]);
  return attach;
}

function bindDeck(host: HTMLDivElement, player: RefObject<Player | null>, current: RefObject<Playback>) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const piece = host.closest<HTMLElement>("[data-object]")!;
  const display = piece.querySelector<HTMLElement>("[data-deck-screen]")!;
  const painted = !motion.matches && !player.current && host.getBoundingClientRect().top < innerHeight
    ? waitForFirstPaint() : undefined;
  let visible = false, loading = false, closed = false;
  function face() {
    player.current?.face(display, !piece.closest("[data-slot]") && !piece.dataset.exiting);
  }
  function release() {
    const parent = player.current?.canvas.parentElement;
    if (parent) {
      delete parent.dataset.renderer;
      parent.parentElement?.querySelector<HTMLElement>("[data-deck-screen]")?.style.removeProperty("transform");
    }
    player.current?.dispose();
    player.current = null;
  }
  function mount(scene: Player) {
    host.appendChild(scene.canvas);
    host.dataset.renderer = scene.backend;
    face();
  }
  async function update() {
    if (closed) return;
    if (motion.matches) return release();
    const active = visible && !document.hidden;
    if (player.current) return player.current.show(active);
    if (!active || loading) return;
    loading = true;
    try {
      const { createPlayer } = await import("./vinylScene");
      if (closed || motion.matches) return;
      const scene = await createPlayer(() => {
        if (player.current === scene) release();
      });
      if (closed || motion.matches) return scene.dispose();
      player.current = scene;
      mount(scene);
      scene.play(current.current);
      scene.show(visible && !document.hidden);
    } catch {
      if (!closed) release();
    } finally {
      painted?.();
      loading = false;
    }
  }
  function aim(event: PointerEvent) {
    if (event.pointerType !== "mouse" || !player.current) return;
    const rect = piece.getBoundingClientRect();
    const normalize = (ratio: number) => Math.max(-1, Math.min(1, ratio * 2 - 1));
    player.current.lean(normalize((event.clientX - rect.left) / rect.width),
      normalize((event.clientY - rect.top) / rect.height));
  }
  function reset() { player.current?.lean(0, 0); }

  if (player.current) mount(player.current);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  observer.observe(host);
  const exit = new MutationObserver(face);
  exit.observe(piece, { attributes: true, attributeFilter: ["data-exiting"] });
  piece.addEventListener("pointermove", aim);
  piece.addEventListener("pointerleave", reset);
  motion.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  return () => {
    closed = true;
    painted?.();
    observer.disconnect();
    exit.disconnect();
    piece.removeEventListener("pointermove", aim);
    piece.removeEventListener("pointerleave", reset);
    motion.removeEventListener("change", update);
    document.removeEventListener("visibilitychange", update);
    reset();
    player.current?.show(false);
  };
}

export function VinylDeck({ playing, attach }: { playing: boolean; attach: Ref<HTMLDivElement> }) {
  return (
    <div className={styles.deck} ref={attach} aria-hidden data-playing={playing}>
      <div className={styles.chassis}>
        <div className={styles.disc}><span>herky.</span></div>
        <div className={styles.pivot} />
      </div>
    </div>
  );
}
