"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type { Player } from "./vinylScene";
import styles from "./VinylDeck.module.css";

export function VinylDeck({ playing }: { playing: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const player = useRef<Player | null>(null);
  const inAlbum = usePathname()?.endsWith("/hobby");
  useEffect(() => {
    if (inAlbum) return;
    const host = root.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let loading = false;
    let failed = false;
    let closed = false;

    function release() {
      player.current?.dispose();
      player.current = null;
      delete host.dataset.renderer;
    }
    function fallback() {
      failed = true;
      release();
    }
    async function update() {
      if (closed || failed) return;
      if (motion.matches) return release();
      const active = visible && !document.hidden;
      if (player.current) return player.current.show(active);
      if (!active || loading) return;
      loading = true;
      try {
        const { createPlayer } = await import("./vinylScene");
        if (closed || motion.matches) return;
        const scene = await createPlayer(fallback);
        if (closed || failed || motion.matches) return scene.dispose();
        player.current = scene;
        host.appendChild(scene.canvas);
        host.dataset.renderer = scene.backend;
        scene.play(host.dataset.playing === "true");
        scene.show(visible && !document.hidden);
      } catch {
        fallback();
      } finally {
        loading = false;
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(host);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      closed = true;
      observer.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      release();
    };
  }, [inAlbum]);

  useEffect(() => player.current?.play(playing), [playing]);

  return (
    <div className={styles.deck} ref={root} aria-hidden data-playing={playing}>
      <div className={styles.disc}><span>herky.</span></div>
      <div className={styles.pivot} />
    </div>
  );
}
