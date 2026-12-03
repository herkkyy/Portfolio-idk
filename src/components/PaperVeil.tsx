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

float vnoise(float x, float salt) {
  float i = floor(x);
  float f = fract(x);
  float u = f * f * (3.0 - 2.0 * f);
  return mix(hash12(vec2(i, uSeed + salt)), hash12(vec2(i + 1.0, uSeed + salt)), u);
}

// Ridged multi-octave paper rip profile matching Carter's wide organic deckle edge
float tearOuter(float xPx, float salt) {
  float nx = xPx / max(uRes.x, 360.0);
  float sweep = (vnoise(nx * 2.6, salt) - 0.5) * 44.0;
  float ridge = (abs(vnoise(nx * 7.5, salt + 3.1) - 0.5) * 2.0 - 0.5) * 22.0;
  float notch = (vnoise(xPx * 0.055, salt + 7.4) - 0.5) * 11.0;
  float teeth = (vnoise(xPx * 0.24, salt + 13.2) - 0.5) * 4.8;
  return sweep + ridge + notch + teeth;
}

float pulpSpan(float xPx, float salt) {
  float nx = xPx / max(uRes.x, 360.0);
  float broad = vnoise(nx * 3.8, salt + 19.3);
  float jag = vnoise(nx * 14.0, salt + 27.1);
  float grain = vnoise(xPx * 0.12, salt + 33.7);
  return 22.0 + broad * 34.0 + jag * 14.0 + grain * 6.0;
}

void main() {
  vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
  float H = max(uRes.y, 1.0);

  vec2 fiberUv = fract(px / 320.0);
  vec3 fiberTex = texture2D(tFiber, fiberUv).rgb;
  float microFuzz = (fiberTex.g - 0.5) * 5.5;

  float topBase = uTop * H;
  float botBase = (1.0 - uBot) * H;

  float topOuter = topBase - 34.0 + tearOuter(px.x, 1.1) + microFuzz;
  float topInner = topOuter + pulpSpan(px.x + 140.0, 5.4);

  float botInner = botBase - pulpSpan(px.x + 210.0, 9.8);
  float botOuter = botInner + pulpSpan(px.x, 14.2) + microFuzz;

  if (px.y < topOuter || px.y > botOuter) {
    float dist = px.y < topOuter ? (topOuter - px.y) : (px.y - botOuter);
    float shadow = exp(-dist * 0.11) * 0.42 * step(0.0, dist);
    gl_FragColor = vec4(0.015, 0.015, 0.018, shadow);
    return;
  }

  bool inTopPulp = px.y >= topOuter && px.y < topInner && uTop > -0.06;
  bool inBotPulp = px.y > botInner && px.y <= botOuter && uBot > -0.06;

  if (inTopPulp || inBotPulp) {
    float t = inTopPulp
      ? clamp((px.y - topOuter) / max(1.0, topInner - topOuter), 0.0, 1.0)
      : clamp((botOuter - px.y) / max(1.0, botOuter - botInner), 0.0, 1.0);

    // Feathered fibrous outer edge + stepped paper ply shading toward dark cardstock
    float outerAlpha = smoothstep(0.0, 0.08 + (1.0 - fiberTex.r) * 0.09, t);
    float plyStep = smoothstep(0.58, 0.96, t);
    vec3 warmPulp = vec3(0.895, 0.885, 0.862) * 0.58 + fiberTex * 0.46;
    vec3 innerPly = vec3(0.755, 0.745, 0.722) * 0.65 + fiberTex * 0.35;
    vec3 pulpCol = mix(warmPulp, innerPly, plyStep * 0.68);
    // Crisp dark coating lip right where the black surface tore
    pulpCol *= 1.0 - 0.22 * smoothstep(0.90, 1.0, t);
    gl_FragColor = vec4(pulpCol, outerAlpha);
    return;
  }

  float grain = (hash12(floor(px * 0.5)) - 0.5) * 0.022;
  float fiberLift = (fiberTex.r - 0.5) * 0.020;
  float vCrease = (exp(-pow((px.x - uRes.x * 0.50) * 0.85, 2.0)) - exp(-pow((px.x - uRes.x * 0.50 - 1.5) * 0.85, 2.0))) * 0.018;
  vec3 stock = vec3(0.110, 0.110, 0.115) + grain + fiberLift + vCrease;
  gl_FragColor = vec4(stock, 1.0);
}
`;

function buildFiberCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#e8e5dd";
  ctx.fillRect(0, 0, 512, 512);

  let s = 48271;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < 260; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const rx = 8 + rnd() * 26;
    const ry = 3 + rnd() * 11;
    const v = Math.round(212 + rnd() * 36);
    ctx.fillStyle = `rgba(${v},${v - 2},${v - 6},0.34)`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.lineWidth = 0.9;
  for (let i = 0; i < 3200; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const len = 6 + rnd() * 20;
    const ang = (rnd() - 0.5) * 1.15;
    ctx.strokeStyle =
      rnd() > 0.44 ? "rgba(255,254,250,0.48)" : "rgba(162,157,148,0.34)";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(ang) * len * 0.5,
      y + Math.sin(ang) * len * 0.5 + (rnd() - 0.5) * 3.5,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len
    );
    ctx.stroke();
  }

  for (let i = 0; i < 380; i++) {
    ctx.fillStyle = "rgba(128,124,116,0.24)";
    ctx.fillRect(rnd() * 512, rnd() * 512, 1.4, 1.4);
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

        // Paint the first WebGL frame BEFORE hiding the solid CSS fallback
        renderOnce();
        document.getElementById("veil")?.classList.add("has-gl");

        const wake = () => {
          if (disposed) return;
          if (!running) {
            running = true;
            gsap.ticker.add(renderOnce);
          }
          renderOnce();
        };

        bindVeilWake(wake);
        if (veilState.active) wake();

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
        // Solid CSS fallback remains active if WebGL is unavailable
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
      data-covered="true"
      aria-hidden="true"
    >
      <div className="paper-veil__fallback" />
      <div ref={hostRef} className="paper-veil__gl" />

      <div className="veil-boot" data-veil-boot>
        <svg width="0" height="0" className="logo-odo__defs" aria-hidden="true">
          <defs>
            <filter id="boot-odo-blur" x="-15%" y="-45%" width="130%" height="190%">
              <feGaussianBlur
                id="boot-odo-fe"
                in="SourceGraphic"
                stdDeviation="0 0"
              />
            </filter>
          </defs>
        </svg>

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
