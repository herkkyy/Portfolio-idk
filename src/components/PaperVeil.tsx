"use client";

import { usePathname } from "next/navigation";
import { routeBadgeForPath } from "./LogoOdometer";
import { createRenderer } from "@/engine/graphics";
import { afterHomeCover } from "@/engine/afterHomeCover";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/engine/env";
import { bindVeilWake, markVeilReady, veilState } from "@/engine/veil";
import { BOOT_STEPS } from "@/engine/veilTiming";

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

uniform vec2 uRes;
uniform float uTop;
uniform float uBot;
uniform float uSeed;
uniform float uTime;
uniform float uLight;
uniform sampler2D tFiber;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(float x, float salt) {
  float i = floor(x);
  float f = fract(x);
  float u = f * f * (3.0 - 2.0 * f);
  return mix(hash12(vec2(i, uSeed + salt)), hash12(vec2(i + 1.0, uSeed + salt)), u);
}

float tearOuter(float xPx, float salt, float qShift) {
  float nx = xPx / max(uRes.x, 360.0);
  float sweep = (vnoise(nx * 1.55, salt) - 0.5) * 48.0;
  float ridge = (abs(vnoise(nx * 4.2, salt + 3.1) - 0.5) * 2.0 - 0.5) * 16.0;
  float notch = (vnoise(xPx * 0.032 + qShift * 0.35, salt + 7.4) - 0.5) * 6.5;
  float teeth = (vnoise(xPx * 0.16 + qShift * 1.1, salt + 13.2) - 0.5) * 3.0;
  return sweep + ridge + notch + teeth;
}

float pulpSpan(float xPx, float salt, float qShift) {
  float nx = xPx / max(uRes.x, 360.0);
  float broad = vnoise(nx * 2.4, salt + 19.3);
  float jag = vnoise(nx * 8.5 + qShift * 0.22, salt + 27.1);
  float grain = vnoise(xPx * 0.09 + qShift * 0.8, salt + 33.7);
  return 18.0 + broad * 26.0 + jag * 9.0 + grain * 4.5;
}

void main() {
  vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
  float H = max(uRes.y, 1.0);
  float topBase = uTop * H;
  float botBase = (1.0 - uBot) * H;

  // Beyond the maximum tear and its shadow the alpha rounds to zero.
  if (px.y < topBase - 128.0 || px.y > botBase + 96.0) {
    gl_FragColor = vec4(0.0);
    return;
  }

  // 8Hz quantized stop-motion crawl on torn paper fibers during veil travel
  float qTime = floor(uTime * 8.0) / 8.0;
  vec2 fiberUv = fract((px + vec2(qTime * 3.0, qTime * 1.5)) / 256.0);
  vec3 fiberTex = texture2D(tFiber, fiberUv).rgb;
  float microFuzz = (fiberTex.g - 0.5) * 5.5;

  // Only the bands next to each edge need the multi-octave pulp profile.
  float topOuter = topBase;
  float topInner = topBase;
  if (px.y < topBase + 64.0) {
    topOuter = topBase - 34.0 + tearOuter(px.x, 1.1, qTime) + microFuzz;
    topInner = topOuter + pulpSpan(px.x + 140.0, 5.4, qTime);
  }
  float botInner = botBase;
  float botOuter = botBase;
  if (px.y > botBase - 58.0) {
    botInner = botBase - pulpSpan(px.x + 210.0, 9.8, qTime);
    botOuter = botInner + pulpSpan(px.x, 14.2, qTime) + microFuzz;
  }

  if (px.y < topOuter || px.y > botOuter) {
    float dist = px.y < topOuter ? (topOuter - px.y) : (px.y - botOuter);
    float shadow = exp(-dist * 0.11) * (0.42 - uLight * 0.14) * step(0.0, dist);
    gl_FragColor = vec4(0.015, 0.015, 0.018, shadow);
    return;
  }

  bool inTopPulp = px.y >= topOuter && px.y < topInner && uTop > -0.06;
  bool inBotPulp = px.y > botInner && px.y <= botOuter && uBot > -0.06;

  if (inTopPulp || inBotPulp) {
    float t = inTopPulp
      ? clamp((px.y - topOuter) / max(1.0, topInner - topOuter), 0.0, 1.0)
      : clamp((botOuter - px.y) / max(1.0, botOuter - botInner), 0.0, 1.0);

    float outerAlpha = smoothstep(0.0, 0.08 + (1.0 - fiberTex.r) * 0.09, t);
    float plyStep = smoothstep(0.58, 0.96, t);
    vec3 warmPulp = mix(
      vec3(0.905, 0.895, 0.872),
      vec3(0.975, 0.968, 0.952),
      uLight
    ) * 0.62 + fiberTex * 0.42;
    vec3 innerPly = mix(
      vec3(0.755, 0.745, 0.722),
      vec3(0.865, 0.855, 0.832),
      uLight
    ) * 0.68 + fiberTex * 0.32;
    vec3 pulpCol = mix(warmPulp, innerPly, plyStep * 0.68);
    pulpCol *= 1.0 - (0.22 - uLight * 0.10) * smoothstep(0.90, 1.0, t);
    gl_FragColor = vec4(pulpCol, outerAlpha);
    return;
  }

  float grain = (hash12(floor(px * 0.5)) - 0.5) * 0.022;
  float fiberLift = (fiberTex.r - 0.5) * 0.020;
  vec2 crease = (px.x - uRes.x * 0.50 - vec2(0.0, 1.5)) * 0.85;
  float vCrease = (exp(-crease.x * crease.x) - exp(-crease.y * crease.y)) * 0.016;
  vec3 baseStock = mix(vec3(0.098, 0.098, 0.106), vec3(0.737, 0.729, 0.718), uLight);
  vec3 stock = baseStock + grain + fiberLift + vCrease;
  gl_FragColor = vec4(stock, 1.0);
}
`;

function buildFiberCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#e8e5dd";
  ctx.fillRect(0, 0, 256, 256);

  let s = 48271;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < 120; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    const rx = 5 + rnd() * 14;
    const ry = 2 + rnd() * 6;
    const v = Math.round(212 + rnd() * 36);
    ctx.fillStyle = `rgba(${v},${v - 2},${v - 6},0.32)`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.lineWidth = 0.85;
  for (let i = 0; i < 900; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    const len = 4 + rnd() * 14;
    const ang = (rnd() - 0.5) * 1.15;
    ctx.strokeStyle =
      rnd() > 0.44 ? "rgba(255,254,250,0.48)" : "rgba(162,157,148,0.34)";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(ang) * len * 0.5,
      y + Math.sin(ang) * len * 0.5 + (rnd() - 0.5) * 2.5,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len
    );
    ctx.stroke();
  }

  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = "rgba(128,124,116,0.22)";
    ctx.fillRect(rnd() * 256, rnd() * 256, 1.2, 1.2);
  }

  return c;
}

export function PaperVeil() {
  const path = usePathname();
  const label = routeBadgeForPath(path, path.startsWith("/id/") ? "id" : "en");
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || prefersReducedMotion()) return;

    let disposed = false;
    let cleanupFn: (() => void) | undefined;

    const mountShader = async () => {
      if (prefersReducedMotion()) return;
      try {
        const { Renderer, Program, Mesh, Triangle, Texture, Vec2 } =
          await import("ogl");
        if (disposed || !host.isConnected) return;

        const renderer = createRenderer(Renderer, {
          dpr: Math.min(window.devicePixelRatio || 1, 2),
          alpha: true,
          premultipliedAlpha: false,
          antialias: false,
        });
        if (!renderer) return markVeilReady();
        const gl = renderer.gl;
        gl.canvas.className = "veil-gl-canvas";
        gl.canvas.setAttribute("aria-hidden", "true");
        host.innerHTML = "";
        host.appendChild(gl.canvas);

        const fiberTex = new Texture(gl, {
          image: buildFiberCanvas(),
          wrapS: gl.REPEAT,
          wrapT: gl.REPEAT,
          generateMipmaps: false,
          minFilter: gl.LINEAR,
          magFilter: gl.LINEAR,
        });

        const readLightFlag = () =>
          document.documentElement.dataset.theme === "light" ? 1.0 : 0.0;

        const program = new Program(gl, {
          vertex: VERT,
          fragment: FRAG,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          uniforms: {
            uRes: { value: new Vec2(window.innerWidth, window.innerHeight) },
            uTop: { value: veilState.uTop },
            uBot: { value: veilState.uBot },
            uSeed: { value: veilState.seed },
            uTime: { value: 0 },
            uLight: { value: readLightFlag() },
            tFiber: { value: fiberTex },
          },
        });

        const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

        const resize = () => {
          const w = Math.max(1, window.innerWidth);
          const h = Math.max(1, window.innerHeight);
          renderer.setSize(w, h);
          program.uniforms.uRes.value.set(w, h);
        };
        resize();

        const t0 = performance.now();
        let rafId = 0;

        const renderFrame = () => {
          program.uniforms.uTop.value = veilState.uTop;
          program.uniforms.uBot.value = veilState.uBot;
          program.uniforms.uSeed.value = veilState.seed;
          program.uniforms.uTime.value = (performance.now() - t0) * 0.001;
          program.uniforms.uLight.value = readLightFlag();
          renderer.render({ scene: mesh });
        };

        const tickLoop = () => {
          rafId = 0;
          if (disposed || !veilState.active) return;
          renderFrame();
        };

        renderFrame();
        document.getElementById("veil")?.classList.add("has-gl");
        markVeilReady();

        const wake = () => {
          if (disposed) return;
          if (veilState.active && !rafId) {
            rafId = requestAnimationFrame(tickLoop);
          } else if (!veilState.active && rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        };

        bindVeilWake(wake);
        if (veilState.active) wake();

        const onResize = () => {
          resize();
          wake();
        };
        window.addEventListener("resize", onResize, { passive: true });

        cleanupFn = () => {
          if (rafId) cancelAnimationFrame(rafId);
          bindVeilWake(null);
          window.removeEventListener("resize", onResize);
          document.getElementById("veil")?.classList.remove("has-gl");
          host.innerHTML = "";
        };
      } catch {
        markVeilReady();
      }
    };

    const cancelMount = afterHomeCover(mountShader, 180);

    return () => {
      disposed = true;
      cancelMount?.();
      cleanupFn?.();
    };
  }, []);

  return (
    <>
      <div
        id="veil-recede-dim"
        className="veil-recede-dim"
        data-veil-dim
        aria-hidden="true"
      />
      <div
        id="veil"
        className="paper-veil is-active"
        data-veil-mode="boot"
        data-covered="true"
        aria-hidden="true"
      >
        <div className="paper-veil__fallback" />
        <div ref={hostRef} className="paper-veil__gl" />

        <div className="veil-boot" data-veil-boot>
          <div className="veil-boot__mark" data-veil-word>
            <span className="veil-boot__circle">H</span>
            <span className="veil-boot__box">{label}</span>
          </div>

          <div className="veil-boot__travel" data-veil-travel>
            <span className="veil-boot__count" data-veil-count>
              <span className="veil-boot__digit">
                <span className="veil-boot__strip" data-veil-strip>
                  {BOOT_STEPS.map((step) => (
                    <span key={step} className="veil-boot__cell">
                      {step}
                    </span>
                  ))}
                </span>
              </span>
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
