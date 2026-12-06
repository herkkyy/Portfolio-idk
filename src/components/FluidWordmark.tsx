"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@/engine/env";

interface FluidWordmarkProps {
  text?: string;
  variant?: "hero" | "footer";
  srText?: string;
}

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
uniform vec4 uTrail[6];
uniform vec3 uInk;
uniform vec3 uCobalt;
uniform vec3 uVermilion;
uniform float uOutline;

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);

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

  if (uOutline > 0.5) {
    float fillMix = clamp(energy * 2.2 + idleFall * 0.2, 0.0, 0.92);
    float bodyAlpha = texture2D(tText, clamp(uv - flow, 0.002, 0.998)).r;
    col = mix(uInk * aC, mix(uCobalt, uVermilion, clamp(warmEdge * 2.5, 0.0, 1.0)), fillMix * bodyAlpha);
    float outAlpha = clamp(max(aC, bodyAlpha * fillMix) + blueEdge + warmEdge, 0.0, 1.0);
    gl_FragColor = vec4(col + uCobalt * blueEdge * 0.8 + uVermilion * warmEdge * 0.75, outAlpha);
    return;
  }

  col = mix(col, uCobalt, blueEdge * 0.92);
  col = mix(col, uVermilion, warmEdge * 0.85);
  float alpha = clamp(max(aC, max(aR * 0.72, aB * 0.78)), 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}
`;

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
    if (!wrap || !host || prefersReducedMotion()) return;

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

        const renderer = new Renderer({
          dpr: Math.min(window.devicePixelRatio || 1, 2),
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

        const trails = Array.from({ length: 6 }, () => new Vec4(-2, -2, 0, 0));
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
            uCobalt: { value: [0.145, 0.255, 1.0] },
            uVermilion: { value: [1.0, 0.357, 0.18] },
            uOutline: { value: isFooter ? 1 : 0 },
          },
        });

        const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

        const paintText = () => {
          const w = Math.max(280, Math.round(wrap.offsetWidth || 640));
          const h = Math.max(76, Math.round(wrap.offsetHeight || 150));
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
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

          let fs = Math.min(h * 0.82, w * 0.28);
          tctx.font = `800 ${fs}px ${fam}, sans-serif`;
          const measured = tctx.measureText(text).width;
          if (measured > 0) fs *= (w * 0.96) / measured;
          fs = Math.min(fs, h * 0.86);
          tctx.font = `800 ${fs}px ${fam}, sans-serif`;
          tctx.textBaseline = "middle";
          tctx.textAlign = "center";

          if (isFooter) {
            tctx.save();
            tctx.lineJoin = "round";
            tctx.strokeStyle = "rgba(255, 255, 255, 0.96)";
            tctx.lineWidth = Math.max(3.2, fs * 0.028);
            tctx.strokeText(text, w * 0.5, h * 0.54);
            tctx.globalCompositeOperation = "destination-out";
            tctx.fillStyle = "#ffffff";
            tctx.fillText(text, w * 0.5, h * 0.54);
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
          if (nx < -0.15 || nx > 1.15 || ny < -0.25 || ny > 1.25) {
            lastPtr.active = false;
            return;
          }
          const vx = lastPtr.active ? (nx - lastPtr.x) * 9.0 : 0.02;
          const vy = lastPtr.active ? (ny - lastPtr.y) * 9.0 : 0.02;
          lastPtr = { x: nx, y: ny, active: true };
          trails[head].set(
            nx,
            ny,
            Math.max(-1.2, Math.min(1.2, vx)),
            Math.max(-1.2, Math.min(1.2, vy))
          );
          head = (head + 1) % trails.length;
        };

        let inView = true;
        const io = new IntersectionObserver(
          ([entry]) => {
            inView = entry.isIntersecting;
          },
          { rootMargin: "120px" }
        );
        io.observe(wrap);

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

        window.addEventListener("pointermove", onMove, { passive: true });

        const tick = (time: number) => {
          if (!inView || document.hidden) return;
          program.uniforms.uTime.value = time;
          for (let i = 0; i < trails.length; i++) {
            trails[i].z *= 0.91;
            trails[i].w *= 0.91;
          }
          renderer.render({ scene: mesh });
        };
        gsap.ticker.add(tick);

        cleanupFn = () => {
          gsap.ticker.remove(tick);
          window.removeEventListener("pointermove", onMove);
          io.disconnect();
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
      if (variant === "footer") {
        const lazyIo = new IntersectionObserver(
          ([entry]) => {
            if (!entry.isIntersecting) return;
            lazyIo.disconnect();
            mountShader();
          },
          { rootMargin: "320px" }
        );
        lazyIo.observe(wrap);
        const prevRemove = removeGate;
        removeGate = () => {
          prevRemove?.();
          lazyIo.disconnect();
        };
        return;
      }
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
      startTimer = setTimeout(onDone, 2800);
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
