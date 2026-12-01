"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@/engine/env";
import { onScroll as subscribeScroll } from "@/engine/scroll";

const VERT = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

// 45-degree rotated halftone print lattice + folded paper + click ripple wavefronts
const FRAG = /* glsl */ `
precision highp float;

varying vec2 vUv;
uniform vec2 uRes;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uHi;
uniform float uDark;
uniform float uScroll;
uniform vec4 uWake[8];
uniform vec4 uRings[6];

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm2(vec2 p) {
  return 0.65 * vnoise(p) + 0.35 * vnoise(p * 2.07 + 11.3);
}

float ringEnergy(vec4 r, vec2 p, float asp) {
  if (r.z <= 0.0001) return 0.0;
  vec2 diff = p - r.xy;
  diff.x *= asp;
  float dist = length(diff);
  float radius = r.z;
  float life = r.w;
  float band1 = exp(-pow((dist - radius) / 0.044, 2.0));
  float band2 = exp(-pow((dist - max(0.0, radius - 0.068)) / 0.034, 2.0)) * 0.54;
  return (band1 + band2) * life;
}

float wakeEnergy(vec2 p, float asp) {
  float e = 0.0;
  for (int i = 0; i < 8; i++) {
    vec4 w = uWake[i];
    if (w.z > 0.001) {
      vec2 d = p - w.xy;
      d.x *= asp;
      e += exp(-dot(d, d) / (0.0052 + w.w * 0.006)) * w.z;
    }
  }
  return e;
}

void main() {
  float asp = uRes.x / max(uRes.y, 1.0);
  vec2 px = gl_FragCoord.xy;
  vec2 vp = vUv;
  vec2 sp = vec2(vp.x * asp, vp.y - uScroll * 0.00008);

  // Subtle archival paper fiber tooth + faint tri-fold crease
  float toothGain = mix(0.028, 0.042, uDark);
  float d = (fbm2(sp * 500.0) - 0.5) * toothGain;
  float hi = 0.0;

  float creaseY1 = exp(-pow((fract(sp.y * 0.9 + 0.33) - 0.5) / 0.004, 2.0));
  float creaseX1 = exp(-pow((vp.x - 0.5) / 0.003, 2.0));
  d += creaseY1 * mix(0.022, 0.03, uDark);
  hi += creaseX1 * mix(0.015, 0.022, uDark);

  // Sum expanding click wavefronts + pointer glide wake
  float rings = 0.0;
  for (int i = 0; i < 6; i++) {
    rings += ringEnergy(uRings[i], vp, asp);
  }
  float wake = wakeEnergy(vp, asp) * 0.52;
  float energy = clamp(rings * 1.15 + wake, 0.0, 1.0);

  // 45-degree rotated halftone print lattice
  float pitch = 5.5;
  mat2 rot45 = mat2(0.70710678, -0.70710678, 0.70710678, 0.70710678);
  vec2 grid = (rot45 * px) / pitch;
  vec2 cid = floor(grid);
  vec2 cellUv = fract(grid) - 0.5;

  // Stochastic stipple activation along the water/ink wavefront
  float thresh = hash(cid) * 0.84 + 0.05;
  float activeDot = step(thresh, energy);
  float dotRadius = mix(0.18, 0.41, clamp(energy, 0.0, 1.0));
  float dotMask = 1.0 - smoothstep(dotRadius - 0.08, dotRadius + 0.06, length(cellUv));
  float stipple = activeDot * dotMask;

  vec3 col = uPaper + (uInk - uPaper) * d + uHi * hi;
  vec3 dotColor = mix(uInk, uHi, uDark);
  float dotStrength = mix(0.32, 0.38, uDark);
  col = mix(col, dotColor, stipple * dotStrength);

  gl_FragColor = vec4(col, 1.0);
}
`;

interface RingState {
  x: number;
  y: number;
  born: number;
}

interface WakeState {
  x: number;
  y: number;
  energy: number;
  spread: number;
}

const RING_LIFE = 1900;
const RING_GAP = 140;

export function PaperRippleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let cleanupFn: (() => void) | null = null;

    import("ogl")
      .then(({ Renderer, Program, Mesh, Triangle }) => {
        if (disposed || !canvas) return;

        let renderer: InstanceType<typeof Renderer>;
        try {
          renderer = new Renderer({
            canvas,
            dpr: Math.min(window.devicePixelRatio || 1, 1.75),
            alpha: false,
            antialias: false,
            depth: false,
            stencil: false,
            powerPreference: "low-power",
          });
        } catch {
          return;
        }

        const gl = renderer.gl;
        const geometry = new Triangle(gl);

        const wakeUniform = new Float32Array(8 * 4);
        const ringsUniform = new Float32Array(6 * 4);

        const readPalette = () => {
          const isLight = document.documentElement.dataset.theme === "light";
          return isLight
            ? {
                dark: 0,
                paper: [0.898, 0.894, 0.878] as [number, number, number],
                ink: [0.11, 0.11, 0.115] as [number, number, number],
                hi: [0.985, 0.982, 0.972] as [number, number, number],
              }
            : {
                dark: 1,
                paper: [0.118, 0.118, 0.122] as [number, number, number],
                ink: [0.055, 0.055, 0.06] as [number, number, number],
                hi: [0.76, 0.76, 0.74] as [number, number, number],
              };
        };

        const initPal = readPalette();
        const program = new Program(gl, {
          vertex: VERT,
          fragment: FRAG,
          uniforms: {
            uRes: { value: [window.innerWidth, window.innerHeight] },
            uPaper: { value: initPal.paper },
            uInk: { value: initPal.ink },
            uHi: { value: initPal.hi },
            uDark: { value: initPal.dark },
            uScroll: { value: window.scrollY || 0 },
            uWake: { value: wakeUniform },
            uRings: { value: ringsUniform },
          },
        });

        const mesh = new Mesh(gl, { geometry, program });

        const rings: RingState[] = [];
        const wake: WakeState[] = Array.from({ length: 8 }, () => ({
          x: 0.5,
          y: 0.5,
          energy: 0,
          spread: 0.3,
        }));
        let wakeHead = 0;
        let lastRingAt = 0;
        let lastMoveAt = 0;
        let active = false;

        const syncThemeUniforms = () => {
          const pal = readPalette();
          program.uniforms.uPaper.value = pal.paper;
          program.uniforms.uInk.value = pal.ink;
          program.uniforms.uHi.value = pal.hi;
          program.uniforms.uDark.value = pal.dark;
        };

        const renderOnce = () => {
          program.uniforms.uScroll.value = window.scrollY || 0;
          renderer.render({ scene: mesh });
        };

        const resize = () => {
          renderer.setSize(window.innerWidth, window.innerHeight);
          program.uniforms.uRes.value = [
            gl.drawingBufferWidth,
            gl.drawingBufferHeight,
          ];
          renderOnce();
        };

        const tick = () => {
          const now = performance.now();
          let anyEnergy = false;

          // Update click wavefront rings
          for (let i = rings.length - 1; i >= 0; i--) {
            const age = now - rings[i].born;
            if (age >= RING_LIFE) {
              rings.splice(i, 1);
            }
          }

          for (let i = 0; i < 6; i++) {
            const base = i * 4;
            const r = rings[i];
            if (r) {
              const t = Math.min(1, (now - r.born) / RING_LIFE);
              const eased = 1 - Math.pow(1 - t, 2.15);
              ringsUniform[base] = r.x;
              ringsUniform[base + 1] = r.y;
              ringsUniform[base + 2] = 0.02 + eased * 1.18;
              ringsUniform[base + 3] = Math.pow(1 - t, 1.45);
              anyEnergy = true;
            } else {
              ringsUniform[base + 2] = 0;
              ringsUniform[base + 3] = 0;
            }
          }

          // Decay pointer wake nodes
          for (let i = 0; i < 8; i++) {
            const w = wake[i];
            w.energy *= 0.91;
            if (w.energy < 0.004) w.energy = 0;
            else anyEnergy = true;
            const base = i * 4;
            wakeUniform[base] = w.x;
            wakeUniform[base + 1] = w.y;
            wakeUniform[base + 2] = w.energy;
            wakeUniform[base + 3] = w.spread;
          }

          renderOnce();

          if (!anyEnergy) {
            active = false;
            gsap.ticker.remove(tick);
          }
        };

        const ensureActive = () => {
          if (!active) {
            active = true;
            gsap.ticker.add(tick);
          }
        };

        const onPointerDown = (e: PointerEvent) => {
          const now = performance.now();
          if (now - lastRingAt < RING_GAP) return;
          lastRingAt = now;
          const x = e.clientX / Math.max(window.innerWidth, 1);
          const y = 1 - e.clientY / Math.max(window.innerHeight, 1);
          if (rings.length >= 6) rings.shift();
          rings.push({ x, y, born: now });
          ensureActive();
        };

        const onPointerMove = (e: PointerEvent) => {
          const now = performance.now();
          if (now - lastMoveAt < 34) return;
          lastMoveAt = now;
          const x = e.clientX / Math.max(window.innerWidth, 1);
          const y = 1 - e.clientY / Math.max(window.innerHeight, 1);
          wake[wakeHead] = {
            x,
            y,
            energy: 0.72,
            spread: 0.35 + (wakeHead % 3) * 0.18,
          };
          wakeHead = (wakeHead + 1) % 8;
          ensureActive();
        };

        const mutObs = new MutationObserver(() => {
          syncThemeUniforms();
          renderOnce();
        });
        mutObs.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme"],
        });

        const offScroll = subscribeScroll(() => {
          if (!active) renderOnce();
        });

        resize();
        document.documentElement.setAttribute("data-paper-gl", "");

        window.addEventListener("resize", resize, { passive: true });
        window.addEventListener("pointerdown", onPointerDown, {
          passive: true,
          capture: true,
        });
        window.addEventListener("pointermove", onPointerMove, { passive: true });

        cleanupFn = () => {
          gsap.ticker.remove(tick);
          mutObs.disconnect();
          offScroll();
          window.removeEventListener("resize", resize);
          window.removeEventListener("pointerdown", onPointerDown, true);
          window.removeEventListener("pointermove", onPointerMove);
          document.documentElement.removeAttribute("data-paper-gl");
        };
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cleanupFn?.();
    };
  }, []);

  return <canvas ref={canvasRef} className="paper-gl" aria-hidden="true" />;
}
