"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@/engine/env";
import type { Lang } from "@/data/types";

interface SamplePoint {
  x: number;
  y: number;
  nx: number;
  ny: number;
  w: number;
}

const VIEW_W = 540;
const VIEW_H = 132;

const SIGNATURE_SVG_PATH =
  "M 34 22 C 30 50, 22 86, 18 110 C 16 118, 22 106, 32 82 C 44 54, 66 36, 86 22 C 80 54, 72 88, 70 108 C 69 116, 84 96, 102 82 C 118 70, 132 66, 136 74 C 140 82, 120 94, 114 88 C 108 82, 120 68, 138 72 C 150 75, 152 96, 166 94 C 178 92, 190 72, 198 68 C 206 64, 204 88, 216 90 C 228 92, 246 44, 254 24 C 246 52, 236 86, 232 104 C 238 88, 256 68, 268 70 C 276 72, 254 84, 246 88 C 256 90, 268 102, 282 98 C 296 94, 306 76, 314 74 C 312 88, 316 96, 328 92 C 340 88, 352 74, 358 72 C 354 94, 344 120, 330 124 C 318 128, 316 114, 332 104 C 364 86, 428 76, 496 72";

const CROSSBAR_PATH = "M 14 66 C 54 58, 108 50, 154 46";

let mainSamples: ReturnType<typeof buildRibbonSamples> | undefined;
let crossSamples: ReturnType<typeof buildRibbonSamples> | undefined;

function buildRibbonSamples(
  pathEl: SVGPathElement,
  steps: number,
  baseWidth: number
): { pts: SamplePoint[]; cumT: number[] } {
  const totalLen = Math.max(1, pathEl.getTotalLength());
  const raw: { x: number; y: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const pt = pathEl.getPointAtLength((i / steps) * totalLen);
    raw.push({ x: pt.x, y: pt.y });
  }

  const pts: SamplePoint[] = [];
  const cumT: number[] = [0];
  let acc = 0;

  for (let i = 0; i <= steps; i++) {
    const prev = raw[Math.max(0, i - 1)];
    const next = raw[Math.min(steps, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const segLen = Math.hypot(dx, dy) || 1;
    const nx = -dy / segLen;
    const ny = dx / segLen;

    if (i > 0) {
      acc += Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y);
      cumT.push(acc);
    }

    const downstroke = Math.max(0, dy / segLen);
    const taperStart = Math.min(1, i / 10);
    const taperEnd = Math.min(1, (steps - i) / 12);
    const taper = Math.min(taperStart, taperEnd);
    const width =
      baseWidth * (0.48 + 0.78 * downstroke) * (0.35 + 0.65 * taper);

    pts.push({ x: raw[i].x, y: raw[i].y, nx, ny, w: width });
  }

  const norm = acc || 1;
  for (let i = 0; i < cumT.length; i++) {
    cumT[i] /= norm;
  }

  return { pts, cumT };
}

function indexAtProgress(cumT: number[], p: number): number {
  const last = cumT.length - 1;
  if (p <= 0) return 0;
  if (p >= 1) return last;
  let lo = 0;
  let hi = last;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cumT[mid] < p) lo = mid;
    else hi = mid;
  }
  const span = cumT[hi] - cumT[lo] || 1;
  return lo + (p - cumT[lo]) / span;
}

export function InkSignature({
  lang = "en",
  autoPlay = false,
}: {
  lang?: Lang;
  autoPlay?: boolean;
}) {
  const wrapRef = useRef<HTMLButtonElement>(null);
  const mainPathRef = useRef<SVGPathElement>(null);
  const crossPathRef = useRef<SVGPathElement>(null);
  const [nearby, setNearby] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setNearby(true);
    }, { rootMargin: "320px" });
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!nearby) return;
    const wrap = wrapRef.current;
    const mainPath = mainPathRef.current;
    const crossPath = crossPathRef.current;
    if (!wrap || !mainPath || !crossPath) return;

    const canvas = document.createElement("canvas");
    canvas.className = "signature__ink";
    canvas.setAttribute("aria-hidden", "true");
    wrap.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.remove();
      return;
    }

    const mainStroke = mainSamples ??= buildRibbonSamples(mainPath, 240, 3.8);
    const crossStroke = crossSamples ??= buildRibbonSamples(crossPath, 60, 2.9);
    wrap.classList.add("is-ink");

    let scale = 1;
    const drawState = { p: prefersReducedMotion() ? 1 : 0 };
    const replayState = { p: 0 };

    const fillStrokeSlice = (
      sample: { pts: SamplePoint[]; cumT: number[] },
      t0: number,
      t1: number,
      widthMult: number,
      alpha: number
    ) => {
      if (t1 <= t0) return;
      const i0 = Math.max(0, Math.floor(indexAtProgress(sample.cumT, t0)));
      const i1 = Math.min(
        sample.pts.length - 1,
        Math.ceil(indexAtProgress(sample.cumT, t1))
      );
      if (i1 - i0 < 1) return;

      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (let i = i0; i <= i1; i++) {
        const pt = sample.pts[i];
        const half = (pt.w * widthMult * scale) / 2;
        const ox = pt.x * scale + pt.nx * half;
        const oy = pt.y * scale + pt.ny * half;
        if (i === i0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
      }
      for (let i = i1; i >= i0; i--) {
        const pt = sample.pts[i];
        const half = (pt.w * widthMult * scale) / 2;
        ctx.lineTo(pt.x * scale - pt.nx * half, pt.y * scale - pt.ny * half);
      }
      ctx.closePath();
      ctx.fill();

      for (const endIdx of [i0, i1]) {
        const pt = sample.pts[endIdx];
        ctx.beginPath();
        ctx.arc(
          pt.x * scale,
          pt.y * scale,
          (pt.w * widthMult * scale) / 2,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const renderRange = (startP: number, endP: number) => {
      ctx.fillStyle = getComputedStyle(wrap).color || "#f3f0e7";

      const mainStart = Math.min(1, Math.max(0, startP / 0.82));
      const mainEnd = Math.min(1, Math.max(0, endP / 0.82));
      fillStrokeSlice(mainStroke, mainStart, mainEnd, 1.45, 0.16);
      fillStrokeSlice(mainStroke, mainStart, mainEnd, 1.0, 0.96);

      const crossStart = Math.min(1, Math.max(0, (startP - 0.78) / 0.18));
      const crossEnd = Math.min(1, Math.max(0, (endP - 0.78) / 0.18));
      fillStrokeSlice(crossStroke, crossStart, crossEnd, 1.35, 0.16);
      fillStrokeSlice(crossStroke, crossStart, crossEnd, 1.0, 0.95);

      if (endP > 0.96 && startP < 0.99) {
        const dotScale = Math.min(1, (endP - 0.96) / 0.04);
        ctx.beginPath();
        ctx.arc(510 * scale, 71 * scale, 2.7 * scale * dotScale, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const paintProgress = (p: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      renderRange(0, p);
    };

    const resize = () => {
      const w = wrap.offsetWidth || wrap.getBoundingClientRect().width || 240;
      if (w < 4) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round((VIEW_H / VIEW_W) * w * dpr);
      scale = canvas.width / VIEW_W;
      paintProgress(drawState.p);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    const mo = new MutationObserver(() => paintProgress(drawState.p));
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const playWrite = (delay = 0.08) => {
      if (prefersReducedMotion()) {
        drawState.p = 1;
        paintProgress(1);
        return;
      }
      gsap.killTweensOf(drawState);
      gsap.to(drawState, {
        p: 1,
        duration: 1.55,
        delay,
        ease: "power2.inOut",
        onUpdate: () => paintProgress(drawState.p),
      });
    };

    let io: IntersectionObserver | null = null;
    if (prefersReducedMotion()) {
      drawState.p = 1;
      paintProgress(1);
    } else if (autoPlay) {
      playWrite(0.22);
    } else {
      io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          playWrite(0.1);
          io?.disconnect();
        },
        { threshold: 0.25 }
      );
      io.observe(wrap);
    }

    const replay = () => {
      if (prefersReducedMotion() || drawState.p < 0.98) return;
      gsap.killTweensOf(replayState);
      replayState.p = 0;
      gsap.to(replayState, {
        p: 1,
        duration: 1.9,
        ease: "power2.inOut",
        onUpdate: () => {
          const eraseHead = Math.min(1, replayState.p * 1.38);
          const rewriteHead = Math.max(0, replayState.p * 1.38 - 0.38);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          renderRange(0, rewriteHead);
          renderRange(eraseHead, 1);
        },
      });
    };

    wrap.addEventListener("mouseenter", replay);
    wrap.addEventListener("click", replay);

    return () => {
      io?.disconnect();
      ro.disconnect();
      mo.disconnect();
      wrap.removeEventListener("mouseenter", replay);
      wrap.removeEventListener("click", replay);
      gsap.killTweensOf([drawState, replayState]);
      wrap.classList.remove("is-ink");
      canvas.remove();
    };
  }, [autoPlay, nearby]);

  return (
    <button
      type="button"
      ref={wrapRef}
      className="signature"
      aria-label={lang === "id" ? "Ulangi tanda tangan Rizky Ananda Herly" : "Replay Rizky Ananda Herly’s signature"}
      title={
        lang === "id"
          ? "Arahkan kursor atau klik untuk menulis ulang tanda tangan"
          : "Hover or click to re-sign in ink"
      }
    >
      <svg
        className="signature__svg"
        role="img"
        aria-label="Rizky Ananda Herly signature"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        fill="none"
      >
        <path
          ref={mainPathRef}
          className="signature__path"
          d={SIGNATURE_SVG_PATH}
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          ref={crossPathRef}
          className="signature__path"
          d={CROSSBAR_PATH}
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="510" cy="71" r="2.6" fill="currentColor" />
      </svg>
    </button>
  );
}
