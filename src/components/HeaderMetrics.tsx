"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import styles from "./HeaderMetrics.module.css";

export function HeaderMetrics() {
  const clock = useRef<HTMLTimeElement>(null);
  const fps = useRef<HTMLSpanElement>(null);
  const lcp = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const local = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta",
    });
    let timer: number;
    const updateClock = () => {
      clearTimeout(timer);
      if (clock.current) clock.current.textContent = local.format();
      timer = window.setTimeout(updateClock, 60000 - Date.now() % 60000);
    };
    updateClock();

    let frames = 0;
    let start = performance.now();
    const reset = () => {
      frames = 0;
      start = performance.now();
      updateClock();
    };
    const tick = () => {
      if (document.hidden) return;
      frames++;
      const now = performance.now();
      const elapsed = now - start;
      if (elapsed < 1000) return;
      if (fps.current) fps.current.textContent = String(Math.round(frames * 1000 / elapsed));
      start = now;
      frames = 0;
    };
    gsap.ticker.add(tick);
    document.addEventListener("visibilitychange", reset);

    // LCP belongs to the document, so keep the initial measurement across soft navigation.
    let observer: PerformanceObserver | undefined;
    if (window.PerformanceObserver?.supportedEntryTypes?.includes("largest-contentful-paint")) {
      observer = new PerformanceObserver(list => {
        const entry = list.getEntries().at(-1);
        if (entry && lcp.current) lcp.current.textContent = (entry.startTime / 1000).toFixed(1) + "s";
      });
      observer.observe({ type: "largest-contentful-paint", buffered: true });
    }
    return () => {
      clearTimeout(timer);
      gsap.ticker.remove(tick);
      document.removeEventListener("visibilitychange", reset);
      observer?.disconnect();
    };
  }, []);

  return (
    <div className={styles.metrics} data-header-metrics aria-hidden="true">
      <span>BDG::<time ref={clock}>--:--</time>WIB</span>
      <span>FPS::<span ref={fps}>—</span></span>
      <span>LCP::<span ref={lcp} /></span>
    </div>
  );
}
