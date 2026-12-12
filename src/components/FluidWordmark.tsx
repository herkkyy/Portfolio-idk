"use client";

import { useEffect, useRef } from "react";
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

    vec3 fluidCol = mix(uCobalt, uVermilion, turn);
    fluidCol = mix(fluidCol, uInk, smoothstep(0.48, 1.45, speed) * 0.64);

    vec2 mask = texture2D(tText, clamp(uv, 0.002, 0.998)).rg;
    float fillMask = mask.r;
    float strokeMask = mask.g;

    float fluidAlpha = smoothstep(0.025, 0.4, speed) * fillMask;
    float rimAlpha = strokeMask * mix(0.62, 0.98, clamp(speed * 1.35, 0.0, 1.0));
    float outAlpha = clamp(max(fluidAlpha, rimAlpha), 0.0, 1.0);
    vec3 outCol = mix(fluidCol, uInk, clamp(rimAlpha * 0.84, 0.0, 1.0));

    gl_FragColor = vec4(outCol, outAlpha);
    return;
  }

  vec2 disp = vec2(0.0);
  float energy = 0.0;

  for (int i = 0; i < 6; i++) {
    vec4 tr = uTrail[i];
    vec2 diff = uv - tr.xy;
    diff.x *= aspect;
    float d = length(diff);
    float falloff = exp(-d * d * 24.0);
    disp += tr.zw * falloff;
    energy += length(tr.zw) * falloff;
  }

  vec2 idlePos = vec2(0.5 + 0.32 * cos(uTime * 0.52), 0.52 + 0.18 * sin(uTime * 0.76));
  vec2 idleDiff = (uv - idlePos) * vec2(aspect, 1.0);
  float idleFall = exp(-dot(idleDiff, idleDiff) * 20.0);
  vec2 idleWave = vec2(sin(uTime * 1.35 + uv.y * 9.0), cos(uTime * 1.08 + uv.x * 7.0)) * 0.0032 * idleFall;

  vec2 flow = clamp(disp * 0.085 + idleWave, vec2(-0.065), vec2(0.065));
  float fringe = clamp(energy * 0.022 + idleFall * 0.002, 0.0, 0.018);

  float aC = texture2D(tText, clamp(uv - flow, 0.002, 0.998)).a;
  float aR = texture2D(tText, clamp(uv - flow * 1.32 + vec2(fringe, 0.0), 0.002, 0.998)).a;
  float aB = texture2D(tText, clamp(uv - flow * 0.72 - vec2(fringe, 0.0), 0.002, 0.998)).a;

  float stir = clamp(energy * 2.6 + idleFall * 0.25, 0.0, 1.0);

  vec3 col = uInk * aC;
  float blueEdge = max(0.0, aB - aC * 0.82) * (0.55 + 0.45 * stir);
  float warmEdge = max(0.0, aR - aC * 0.84) * (0.5 + 0.5 * stir);

  col = mix(col, uCobalt, blueEdge * 0.92);
  col = mix(col, uVermilion, warmEdge * 0.85);
  float alpha = clamp(max(aC, max(aR * 0.72, aB * 0.78)), 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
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
  text = "HERKY.",
  variant = "hero",
  srText,
}: FluidWordmarkProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const host = hostRef.current;
    if (
      !wrap ||
      !host ||
      prefersReducedMotion() ||
      (variant === "hero" && isTouch())
    ) {
      return;
    }

    let disposed = false;
    let started = false;
    let cleanupFn: (() => void) | undefined;
    let startTimer: ReturnType<typeof setTimeout> | null = null;
    let removeGate: (() => void) | null = null;

    const mountShader = async () => {
      if (disposed || started) return;
      started = true;
      try {
        const { Renderer, Program, Mesh, Triangle, Texture, Vec2, Vec4 } =
          await import("ogl");
        await document.fonts.ready;
        if (disposed || !wrap.isConnected) return;

        const touch = isTouch();
        const maxDpr = touch ? 1.25 : 1.75;
        const renderer = new Renderer({
          dpr: Math.min(window.devicePixelRatio || 1, maxDpr),
          alpha: true,
          premultipliedAlpha: false,
          antialias: true,
        });
        const gl = renderer.gl;
        gl.canvas.className = "fluid-wordmark__canvas";
        gl.canvas.setAttribute("aria-hidden", "true");
        host.innerHTML = "";
        host.appendChild(gl.canvas);

        const textCanvas = document.createElement("canvas");
        const tctx = textCanvas.getContext("2d")!;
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
        const isFooter = variant === "footer";

        const getInkColor = (): [number, number, number] => {
          if (isFooter) return [0.953, 0.941, 0.906];
          const isLight = document.documentElement.dataset.theme === "light";
          return isLight ? [0.086, 0.086, 0.092] : [0.961, 0.957, 0.945];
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
            uCobalt: {
              value: isFooter ? [0.227, 0.122, 1.0] : [0.145, 0.255, 1.0],
            },
            uVermilion: { value: [1.0, 0.357, 0.18] },
            uOutline: { value: isFooter ? 1 : 0 },
          },
        });

        const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

        const paintText = () => {
          const w = Math.max(280, Math.round(wrap.offsetWidth || 640));
          const h = Math.max(76, Math.round(wrap.offsetHeight || 150));
          const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
          renderer.setSize(w, h);
          program.uniforms.uRes.value.set(w, h);

          textCanvas.width = Math.round(w * dpr);
          textCanvas.height = Math.round(h * dpr);
          tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          tctx.clearRect(0, 0, w, h);

          const fam =
            getComputedStyle(document.documentElement)
              .getPropertyValue("--font-display")
              .trim() || "sans-serif";

          let fs = Math.min(h * 0.84, w * 0.3);
          tctx.font = `800 ${fs}px ${fam}, sans-serif`;
          const measured = tctx.measureText(text).width;
          if (measured > 0) fs *= (w * 0.97) / measured;
          fs = Math.min(fs, h * 0.88);
          tctx.font = `800 ${fs}px ${fam}, sans-serif`;
          tctx.textBaseline = "middle";
          tctx.textAlign = "center";

          if (isFooter) {
            tctx.save();
            tctx.fillStyle = "#ff0000";
            tctx.fillText(text, w * 0.5, h * 0.54);
            tctx.globalCompositeOperation = "lighter";
            tctx.lineJoin = "round";
            tctx.strokeStyle = "#00ff00";
            tctx.lineWidth = Math.max(2.2, fs * 0.018);
            tctx.strokeText(text, w * 0.5, h * 0.54);
            tctx.restore();
          } else {
            tctx.fillStyle = "#ffffff";
            tctx.fillText(text, w * 0.5, h * 0.54);
          }

          tex.needsUpdate = true;
          wrap.classList.add("is-gl-ready");
        };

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
          const gain = isFooter ? 13.5 : 9.0;
          const vx = lastPtr.active ? (nx - lastPtr.x) * gain : 0.14;
          const vy = lastPtr.active ? (ny - lastPtr.y) * gain : 0.08;
          lastPtr = { x: nx, y: ny, active: true };
          trails[head].set(
            nx,
            ny,
            Math.max(-1.8, Math.min(1.8, vx)),
            Math.max(-1.8, Math.min(1.8, vy))
          );
          head = (head + 1) % trails.length;
        };

        const ro = new ResizeObserver(() => paintText());
        ro.observe(wrap);

        const mo = new MutationObserver(() => {
          const nextInk = getInkColor();
          program.uniforms.uInk.value = nextInk;
        });
        mo.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme"],
        });

        if (!touch) {
          window.addEventListener("pointermove", onMove, { passive: true });
        }

        const decay = isFooter ? 0.945 : 0.91;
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
          ro.disconnect();
          mo.disconnect();
          wrap.classList.remove("is-gl-ready");
          host.innerHTML = "";
        };
      } catch {
        // Static DOM wordmark stays visible if WebGL is unavailable
      }
    };

    const scheduleMount = () => {
      if (disposed) return;
      mountShader();
    };

    if (document.documentElement.classList.contains("is-veil-done")) {
      scheduleMount();
    } else {
      const onDone = () => {
        removeGate?.();
        removeGate = null;
        if (startTimer) clearTimeout(startTimer);
        scheduleMount();
      };
      window.addEventListener("rh:veil-done", onDone, { once: true });
      removeGate = () => window.removeEventListener("rh:veil-done", onDone);
      startTimer = setTimeout(onDone, 2600);
    }

    return () => {
      disposed = true;
      removeGate?.();
      if (startTimer) clearTimeout(startTimer);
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
