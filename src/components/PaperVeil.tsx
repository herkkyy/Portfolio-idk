"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@/engine/env";
import { BOOT_STEPS, bindVeilWake, veilState } from "@/engine/veil";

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
uniform sampler2D tFiber;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(float x) {
  float i = floor(x);
  float f = fract(x);
  float u = f * f * (3.0 - 2.0 * f);
  return mix(hash12(vec2(i, uSeed)), hash12(vec2(i + 1.0, uSeed)), u);
}

float tearProfile(float xPx, float salt) {
  float x = xPx / max(uRes.x, 320.0);
  float macro = (vnoise(x * 3.4 + salt) - 0.5) * 28.0;
  float med = (vnoise(x * 13.0 + salt * 2.1) - 0.5) * 14.0;
  float fine = (vnoise(xPx * 0.09 + salt * 3.7) - 0.5) * 6.5;
  float fuzz = (vnoise(xPx * 0.42 + salt * 5.3) - 0.5) * 2.8;
  return macro + med + fine + fuzz;
}

void main() {
  vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
  float H = max(uRes.y, 1.0);

  float topBase = uTop * H;
  float botBase = (1.0 - uBot) * H;

  float topOuter = topBase - 22.0 + tearProfile(px.x, 1.15);
  float topInner = topOuter + 18.0 + abs(tearProfile(px.x + 190.0, 4.6)) * 0.72;

  float botInner = botBase - 18.0 + tearProfile(px.x, 7.35);
  float botOuter = botInner + 20.0 + abs(tearProfile(px.x + 260.0, 11.2)) * 0.78;

  // Outside both tear limits: cast a soft archival shadow right next to the torn pulp
  if (px.y < topOuter || px.y > botOuter) {
    float dTop = topOuter - px.y;
    float dBot = px.y - botOuter;
    float dist = px.y < topOuter ? dTop : dBot;
    float sh = exp(-dist * 0.16) * 0.34 * step(0.0, dist);
    gl_FragColor = vec4(0.02, 0.02, 0.025, sh);
    return;
  }

  vec2 fiberUv = fract(px / 360.0);
  vec3 fiberTex = texture2D(tFiber, fiberUv).rgb;

  // Exposed white/cream inner paper pulp band along the torn top or bottom edge
  bool inTopPulp = px.y >= topOuter && px.y < topInner && uTop > -0.04;
  bool inBotPulp = px.y > botInner && px.y <= botOuter && uBot > -0.04;

  if (inTopPulp || inBotPulp) {
    float t = inTopPulp
      ? clamp((px.y - topOuter) / max(1.0, topInner - topOuter), 0.0, 1.0)
      : clamp((botOuter - px.y) / max(1.0, botOuter - botInner), 0.0, 1.0);
    float edgeFeather = smoothstep(0.0, 0.12, t);
    float seamShade = 1.0 - 0.14 * smoothstep(0.72, 1.0, t);
    vec3 pulp = (vec3(0.905, 0.894, 0.866) * 0.62 + fiberTex * 0.42) * seamShade;
    gl_FragColor = vec4(pulp, edgeFeather);
    return;
  }

  // Solid charcoal cardstock body with fixed-viewport letterpress grain and subtle fold
  float grain = (hash12(floor(px * 0.5)) - 0.5) * 0.026;
  float fiberLift = (fiberTex.r - 0.5) * 0.024;
  float vSeam = exp(-pow((px.x - uRes.x * 0.52) * 0.14, 2.0)) * 0.014;
  float hCrease = exp(-pow((px.y - H * 0.48 + sin(px.x * 0.005) * 6.0) * 0.15, 2.0)) * 0.016;
  vec3 stock = vec3(0.110, 0.110, 0.116) + grain + fiberLift + vSeam - hCrease;
  gl_FragColor = vec4(stock, 1.0);
}
`;

function buildFiberCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ece9e1";
  ctx.fillRect(0, 0, 512, 512);

  let s = 48271;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < 220; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const rx = 6 + rnd() * 22;
    const ry = 3 + rnd() * 10;
    const v = Math.round(218 + rnd() * 28);
    ctx.fillStyle = `rgba(${v},${v - 2},${v - 6},0.28)`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.lineWidth = 0.85;
  for (let i = 0; i < 2400; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const len = 5 + rnd() * 18;
    const ang = (rnd() - 0.5) * 0.95;
    const shade = rnd() > 0.45 ? "rgba(255,253,248,0.42)" : "rgba(176,171,160,0.30)";
    ctx.strokeStyle = shade;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(ang) * len * 0.5,
      y + Math.sin(ang) * len * 0.5 + (rnd() - 0.5) * 3,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len
    );
    ctx.stroke();
  }

  for (let i = 0; i < 320; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    ctx.fillStyle = "rgba(138,133,124,0.22)";
    ctx.fillRect(x, y, 1.3, 1.3);
  }

  return c;
}

export function PaperVeil() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || prefersReducedMotion()) return;

    let disposed = false;
    let cleanupFn: (() => void) | undefined;

    (async () => {
      try {
        const { Renderer, Program, Mesh, Triangle, Texture, Vec2 } =
          await import("ogl");
        if (disposed || !host.isConnected) return;

        const renderer = new Renderer({
          dpr: Math.min(window.devicePixelRatio || 1, 2),
          alpha: true,
          premultipliedAlpha: false,
          antialias: false,
        });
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
        document.getElementById("veil")?.classList.add("has-gl");

        let running = false;
        const renderOnce = () => {
          program.uniforms.uTop.value = veilState.uTop;
          program.uniforms.uBot.value = veilState.uBot;
          program.uniforms.uSeed.value = veilState.seed;
          renderer.render({ scene: mesh });
          if (!veilState.active && running) {
            running = false;
            gsap.ticker.remove(renderOnce);
          }
        };

        const wake = () => {
          if (disposed) return;
          if (!running) {
            running = true;
            gsap.ticker.add(renderOnce);
          }
          renderOnce();
        };

        bindVeilWake(wake);
        wake();

        const onResize = () => {
          resize();
          if (veilState.active) renderOnce();
        };
        window.addEventListener("resize", onResize, { passive: true });

        cleanupFn = () => {
          bindVeilWake(null);
          if (running) gsap.ticker.remove(renderOnce);
          window.removeEventListener("resize", onResize);
          document.getElementById("veil")?.classList.remove("has-gl");
          host.innerHTML = "";
        };
      } catch {
        // CSS fallback panel handles veil transitions if WebGL is unavailable
      }
    })();

    return () => {
      disposed = true;
      cleanupFn?.();
    };
  }, []);

  return (
    <div
      id="veil"
      className="paper-veil is-active"
      data-veil-mode="boot"
      aria-hidden="true"
    >
      <div className="paper-veil__fallback" />
      <div ref={hostRef} className="paper-veil__gl" />

      <div className="veil-boot" data-veil-boot>
        <div className="veil-boot__mark" data-veil-out>
          <span className="veil-boot__circle">H</span>
          <span className="veil-boot__box">R</span>
        </div>

        <div className="veil-boot__odo" data-veil-out>
          <div className="veil-boot__window">
            <div className="veil-boot__strip" data-veil-strip>
              {BOOT_STEPS.map((val) => (
                <span key={val} className="veil-boot__digit">
                  {val}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
