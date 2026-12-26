"use client";

import { createRenderer } from "@/engine/graphics";

import { useEffect, useRef } from "react";
import { nearFooter } from "./nearFooter";
import { gsap } from "gsap";
import { isTouch, prefersReducedMotion } from "@/engine/env";

interface FluidWordmarkProps {
  text?: string;
  variant?: "hero" | "footer";
  srText?: string;
}

const TRAIL_LEN = 12;

const VERT = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tText;
uniform float uTime;
uniform vec2 uRes;
uniform vec4 uTrail[${TRAIL_LEN}];
uniform vec3 uInk;
uniform vec3 uCobalt;
uniform vec3 uVermilion;
uniform float uOutline;

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);

  if (uOutline > 0.5) {
    vec2 vel = vec2(0.0);
    for (int i = 0; i < ${TRAIL_LEN}; i++) {
      vec4 tr = uTrail[i];
      vec2 diff = (uv - tr.xy) * vec2(aspect, 1.0);
      float falloff = exp(-dot(diff, diff) * 8.5);
      vel += tr.zw * falloff;
    }

    float sweepCycle = mod(uTime, 5.8);
    if (sweepCycle < 2.5) {
      float p = sweepCycle / 2.5;
      vec2 sweepPos = vec2(-0.12 + p * 1.24, 0.5 + 0.16 * sin(p * 6.28318));
      vec2 sDiff = (uv - sweepPos) * vec2(aspect, 1.0);
      float sFall = exp(-dot(sDiff, sDiff) * 7.2) * sin(p * 3.14159);
      vel += vec2(0.84, 0.48 * cos(p * 6.28318)) * sFall;
    }

    float speed = length(vel);
    float angle = atan(vel.y, vel.x + 1e-5);
    float turn = 0.5 + 0.5 * cos(angle * 2.0);

    vec3 fluidCol = mix(vec3(0.31, 0.11, 0.07), uVermilion, turn * 0.72);
    fluidCol = mix(fluidCol, uInk, smoothstep(0.48, 1.45, speed) * 0.64);

    vec2 mask = texture2D(tText, clamp(uv, 0.002, 0.998)).rg;
    float fillMask = mask.r;
    float strokeMask = mask.g;

    float fluidAlpha = smoothstep(0.025, 0.4, speed) * fillMask;
    float rimAlpha = strokeMask * mix(0.60, 0.96, clamp(speed * 1.35, 0.0, 1.0));
    float outAlpha = clamp(max(fluidAlpha, rimAlpha), 0.0, 1.0);
    vec3 outCol = mix(fluidCol, uInk, strokeMask);

    gl_FragColor = vec4(outCol, outAlpha);
    return;
  }

  // S&B HeroLiquid: base electric cobalt letters + downstream velocity UV push + extruded #ff5b2e vermilion smear trail
  vec2 vel = vec2(0.0);
  for (int i = 0; i < ${TRAIL_LEN}; i++) {
    vec4 tr = uTrail[i];
    vec2 diff = (uv - tr.xy) * vec2(aspect, 1.0);
    float falloff = exp(-dot(diff, diff) * 14.5);
    vel += tr.zw * falloff;
  }

  // Automatic 6.0s idle sine-wave sweep across the right half of the wordmark
  float idleCycle = mod(uTime, 6.0);
  if (idleCycle < 2.35) {
    float p = idleCycle / 2.35;
    float env = sin(p * 3.14159265);
    vec2 sweepPos = vec2(0.32 + p * 0.56, 0.50 + 0.14 * sin(p * 6.2831853));
    vec2 sDiff = (uv - sweepPos) * vec2(aspect, 1.0);
    float sFall = exp(-dot(sDiff, sDiff) * 12.0) * env;
    vel += vec2(0.76, -0.44 * cos(p * 3.14159265)) * sFall;
  }

  float speed = length(vel);
  vec2 push = clamp(vel * 0.048, vec2(-0.115), vec2(0.115));

  float ink = texture2D(tText, clamp(uv - push * 0.56, 0.002, 0.998)).a;
  float trail1 = texture2D(tText, clamp(uv - push * 1.62 + vec2(0.004, 0.005), 0.002, 0.998)).a;
  float trail2 = texture2D(
    tText,
    clamp(uv - push * 2.38 + vec2(0.0, abs(push.x) * 0.24), 0.002, 0.998)
  ).a;
  // Subtle crisp architectural shadow edge at rest (matching S&B letter extrusion)
  float restExtrude = texture2D(tText, clamp(uv + vec2(0.0045, 0.0065), 0.002, 0.998)).a;

  float trail = max(max(trail1, trail2 * 0.9), restExtrude * 0.94);
  float smear = clamp(trail - ink * 0.94, 0.0, 1.0);

  float hotMix = clamp(speed * 0.62, 0.0, 0.86) * smoothstep(0.12, 0.95, trail1);
  vec3 letterCol = mix(uCobalt, uVermilion, hotMix);

  float outAlpha = clamp(max(ink, smear), 0.0, 1.0);
  if (outAlpha <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec3 finalCol = mix(uVermilion, letterCol, clamp(ink / max(outAlpha, 0.001), 0.0, 1.0));
  gl_FragColor = vec4(finalCol, outAlpha);
}
`;

function isWordmarkExposed(wrapEl: HTMLElement, isFooter: boolean): boolean {
  const rect = wrapEl.getBoundingClientRect();
  if (rect.bottom <= -60 || rect.top >= window.innerHeight + 60) return false;
  if (!isFooter) return true;
  const footEl = wrapEl.closest(".sticky-foot") as HTMLElement | null;
  const sheetEl = document.querySelector<HTMLElement>(".page-sheet");
  if (footEl && sheetEl && getComputedStyle(footEl).position === "sticky") {
    return sheetEl.getBoundingClientRect().bottom < window.innerHeight - 6;
  }
  return true;
}

export function FluidWordmark({
  text = "herky.",
  variant = "hero",
  srText,
}: FluidWordmarkProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const host = hostRef.current;
    if (!wrap || !host) return;
    const isFooter = variant === "footer";
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const dom = wrap.querySelector<HTMLElement>(".fluid-wordmark__dom")!;
    const textCanvas = document.createElement("canvas");
    const tctx = textCanvas.getContext("2d");
    if (!tctx) return;

    // Fit the ink bounds, including the descender and the final dot.
    const fit = () => {
      const w = wrap.clientWidth || 1;
      const h = wrap.clientHeight || 1;
      const family = getComputedStyle(dom).fontFamily;
      const setFont = (size: number) => {
        tctx.font = `800 ${size}px ${family}`;
        tctx.letterSpacing = `${-0.055 * size}px`;
      };
      setFont(240);
      const m = tctx.measureText(text);
      const desired = 240 * w * (isFooter ? 0.984 : 0.935) /
        Math.max(1, m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
      const limit = 240 * h * 0.91 /
        Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
      const fs = Math.min(desired, limit * (isFooter ? 2.6 : 1.12));
      const stretch = Math.min(1, limit / fs);
      dom.style.fontSize = `${fs}px`;
      dom.style.transform = `scaleY(${stretch})`;
      wrap.dataset.fontSize = fs.toFixed(1);
      setFont(fs);
      return { fs, stretch, metrics: tctx.measureText(text) };
    };

    let disposed = false;
    let started = false;
    let cleanupFn: (() => void) | undefined;
    let repaint: (() => void) | undefined;
    let removeGate: (() => void) | null = null;

    const mountShader = async () => {
      if (disposed || started || prefersReducedMotion() || (!isFooter && isTouch())) return;
      started = true;
      try {
        const { Renderer, Program, Mesh, Triangle, Texture, Vec2, Vec4 } =
          await import("ogl");
        await document.fonts.ready;
        if (disposed || motion.matches || !wrap.isConnected || cleanupFn) return;

        const touch = isTouch();
        const maxDpr = touch ? 1.25 : 1.85;
        const renderer = createRenderer(Renderer, {
          dpr: Math.min(window.devicePixelRatio || 1, maxDpr),
          alpha: true,
          premultipliedAlpha: false,
          antialias: true,
        });
        if (!renderer) return;
        const gl = renderer.gl;
        gl.canvas.className = "fluid-wordmark__canvas";
        gl.canvas.setAttribute("aria-hidden", "true");
        host.innerHTML = "";
        host.appendChild(gl.canvas);

        const tex = new Texture(gl, {
          image: textCanvas,
          generateMipmaps: false,
          minFilter: gl.LINEAR,
          magFilter: gl.LINEAR,
          premultiplyAlpha: false,
        });

        const trails = Array.from(
          { length: TRAIL_LEN },
          () => new Vec4(-2, -2, 0, 0)
        );

        const getInkColor = (): [number, number, number] => {
          if (isFooter) return [0.953, 0.941, 0.906];
          const isLight = document.documentElement.dataset.theme === "light";
          return isLight ? [0.071, 0.071, 0.071] : [0.961, 0.957, 0.945];
        };

        const getCobaltColor = (): [number, number, number] => {
          if (isFooter) return [0.227, 0.122, 1.0];
          const isLight = document.documentElement.dataset.theme === "light";
          // #3a1fff on light paper (#f3f0e7), #5b47ff on dark charcoal (#141415) for WCAG AA >=3.3:1
          return isLight ? [0.227, 0.122, 1.0] : [0.357, 0.278, 1.0];
        };

        const program = new Program(gl, {
          vertex: VERT,
          fragment: FRAG,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          uniforms: {
            tText: { value: tex },
            uTime: { value: 0 },
            uRes: { value: new Vec2(1, 1) },
            uTrail: { value: trails },
            uInk: { value: getInkColor() },
            uCobalt: { value: getCobaltColor() },
            uVermilion: { value: [1.0, 0.357, 0.18] },
            uOutline: { value: isFooter ? 1 : 0 },
          },
        });

        const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

        const paintText = () => {
          const w = Math.max(1, wrap.clientWidth);
          const h = Math.max(1, wrap.clientHeight);
          const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
          renderer.setSize(w, h);
          program.uniforms.uRes.value.set(w, h);

          textCanvas.width = Math.round(w * dpr);
          textCanvas.height = Math.round(h * dpr);
          tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          tctx.clearRect(0, 0, w, h);

          const { fs, stretch, metrics } = fit();
          const x = (w + metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) / 2;
          const y = (h / stretch + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
          tctx.scale(1, stretch);

          if (isFooter) {
            tctx.save();
            tctx.fillStyle = "#ff0000";
            tctx.fillText(text, x, y);
            tctx.globalCompositeOperation = "lighter";
            tctx.lineJoin = "round";
            tctx.strokeStyle = "#00ff00";
            tctx.lineWidth = Math.max(1.4, fs * 0.005);
            tctx.strokeText(text, x, y);
            tctx.restore();
          } else {
            tctx.fillStyle = "#ffffff";
            tctx.fillText(text, x, y);
          }

          tex.needsUpdate = true;
          renderer.render({ scene: mesh });
          wrap.classList.add("is-gl-ready");
        };

        repaint = paintText;
        paintText();

        let lastPtr = { x: 0.5, y: 0.5, active: false };
        let head = 0;
        const onMove = (e: PointerEvent) => {
          const r = wrap.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) return;
          const nx = (e.clientX - r.left) / r.width;
          const ny = 1 - (e.clientY - r.top) / r.height;
          if (nx < -0.18 || nx > 1.18 || ny < -0.3 || ny > 1.3) {
            lastPtr.active = false;
            return;
          }
          const gain = isFooter ? 13.5 : 11.5;
          const vx = lastPtr.active ? (nx - lastPtr.x) * gain : 0.16;
          const vy = lastPtr.active ? (ny - lastPtr.y) * gain : 0.08;
          lastPtr = { x: nx, y: ny, active: true };
          trails[head].set(
            nx,
            ny,
            Math.max(-2.1, Math.min(2.1, vx)),
            Math.max(-2.1, Math.min(2.1, vy))
          );
          head = (head + 1) % trails.length;
        };


        const mo = new MutationObserver(() => {
          program.uniforms.uInk.value = getInkColor();
          program.uniforms.uCobalt.value = getCobaltColor();
        });
        mo.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme"],
        });

        if (!touch) {
          window.addEventListener("pointermove", onMove, { passive: true });
        }

        const decay = isFooter ? 0.945 : 0.925;
        const tick = (time: number) => {
          if (document.hidden || !isWordmarkExposed(wrap, isFooter)) return;
          program.uniforms.uTime.value = time;
          for (let i = 0; i < trails.length; i++) {
            trails[i].z *= decay;
            trails[i].w *= decay;
          }
          renderer.render({ scene: mesh });
        };
        gsap.ticker.add(tick);

        cleanupFn = () => {
          gsap.ticker.remove(tick);
          if (!touch) {
            window.removeEventListener("pointermove", onMove);
          }
          repaint = undefined;
          mo.disconnect();
          wrap.classList.remove("is-gl-ready");
          gl.canvas.remove();
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        };
      } catch {
        // Static DOM wordmark stays visible if WebGL is unavailable
      }
    };

    const refresh = () => {
      if (disposed) return;
      if (repaint) repaint();
      else fit();
    };
    const watchMotion = () => {
      removeGate?.();
      if (motion.matches) {
        cleanupFn?.();
        cleanupFn = undefined;
        started = false;
      } else if (isFooter) {
        removeGate = nearFooter(mountShader, 420);
      } else {
        void mountShader();
      }
    };
    const ro = new ResizeObserver(refresh);
    ro.observe(wrap);
    void document.fonts.ready.then(refresh);
    watchMotion();
    motion.addEventListener("change", watchMotion);
    return () => {
      disposed = true;
      ro.disconnect();
      motion.removeEventListener("change", watchMotion);
      removeGate?.();
      cleanupFn?.();
    };
  }, [text, variant]);

  return (
    <div
      ref={wrapRef}
      className={`fluid-wordmark fluid-wordmark--${variant}`}
    >
      {variant === "hero" ? (
        <h1 className="fluid-wordmark__dom">
          <span>{text}</span>
          {srText ? <span className="sr-only"> · {srText}</span> : null}
        </h1>
      ) : (
        <div className="fluid-wordmark__dom" aria-hidden="true">
          {text}
        </div>
      )}
      <div ref={hostRef} className="fluid-wordmark__host" aria-hidden="true" />
    </div>
  );
}
