"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@/engine/env";

const VERT = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const WAKE_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D tPrev;
uniform vec2 uRes;
uniform vec2 uSplat;
uniform vec2 uDir;
uniform float uForce;

void main() {
  vec4 prev = texture2D(tPrev, vUv);
  vec2 vel = (prev.xy * 2.0 - 1.0) * 0.945;
  float energy = prev.z * 0.962;

  if (uForce > 0.001) {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = vUv - uSplat;
    p.x *= aspect;

    vec2 fwd = length(uDir) > 0.001 ? normalize(uDir) : vec2(1.0, 0.0);
    vec2 perp = vec2(-fwd.y, fwd.x);
    float along = dot(p, fwd) / 0.145;
    float across = dot(p, perp) / 0.082;
    float falloff = exp(-(along * along + across * across) * 2.15);

    vel = clamp(vel + uDir * (falloff * uForce * 0.72), vec2(-1.0), vec2(1.0));
    energy = clamp(energy + falloff * uForce * 0.92, 0.0, 1.0);
  }

  gl_FragColor = vec4(vel * 0.5 + 0.5, energy, 1.0);
}
`;

const COMP_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D tWake;
uniform vec2 uRes;
uniform float uDark;
uniform vec3 uRings[6];

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float foldLine(float coord, float target) {
  float d = coord - target;
  float shade = exp(-d * d * 0.75);
  float hilite = exp(-(d - 1.4) * (d - 1.4) * 0.75);
  return (hilite - shade) * 0.011;
}

float ringEnergy(vec2 px, vec3 r, float maxRad, float caustic) {
  if (r.z < 0.0 || r.z > 1.0) return 0.0;
  float prog = 1.0 - pow(1.0 - r.z, 2.35);
  float rad = prog * maxRad;
  float d = length(px - r.xy) + (caustic - 0.5) * 26.0;

  // Primary crest + secondary harmonic ripple + wide comet wake
  float front = exp(-pow((d - rad) / 22.0, 2.0));
  float secondWave = exp(-pow((d - (rad - 66.0)) / 18.0, 2.0)) * 0.54 * step(70.0, rad);
  float tailSpan = max(54.0, rad * 0.38);
  float tail = smoothstep(rad - tailSpan, rad, d) * step(d, rad) * 0.36;

  float fade = (1.0 - smoothstep(0.58, 1.0, r.z)) * smoothstep(0.0, 0.03, r.z);
  return (front + secondWave + tail) * fade;
}

void main() {
  vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
  vec4 wk = texture2D(tWake, vUv);
  vec2 wakeVel = wk.xy * 2.0 - 1.0;
  float wakeAmt = wk.z;

  // Refract paper fiber & razor-thin fold lines along cursor wake
  vec2 sp = px + wakeVel * 32.0;

  float grain = (hash12(floor(sp * 0.5)) - 0.5) * 0.022;
  float fineGrain = (hash12(sp * 0.87) - 0.5) * 0.012;

  float crease =
    foldLine(sp.y + sin(sp.x * 0.0035) * 2.5, uRes.y * 0.36) +
    foldLine(sp.y + cos(sp.x * 0.0031) * 2.5, uRes.y * 0.72) +
    foldLine(sp.x + sin(sp.y * 0.0033) * 2.0, uRes.x * 0.50);

  vec3 darkBase = vec3(0.118, 0.118, 0.122);
  vec3 lightBase = vec3(0.953, 0.941, 0.906);
  vec3 base = mix(lightBase, darkBase, uDark) + grain + fineGrain + crease;

  float caustic =
    vnoise2(sp * 0.014) * 0.65 + vnoise2(sp * 0.042 + 11.7) * 0.35;

  float maxRad = length(uRes) * 0.88;
  float wave = 0.0;
  for (int i = 0; i < 6; i++) {
    wave += ringEnergy(px, uRings[i], maxRad, caustic);
  }

  // Combine click water shockwave + speckled cursor wake cloud
  float wakeCloud = wakeAmt * (0.45 + 0.75 * caustic);
  float plume = clamp(wave * (0.72 + 0.52 * caustic) + wakeCloud * 0.72, 0.0, 1.35);

  if (plume > 0.008) {
    float pitch = 6.2;
    mat2 rot45 = mat2(0.70710678, -0.70710678, 0.70710678, 0.70710678);
    vec2 rpx = rot45 * sp;
    vec2 cell = floor(rpx / pitch);
    vec2 local = fract(rpx / pitch) - 0.5;
    float cellRand = hash12(cell);

    // Thresholded organic speckle so outer wake breaks into discrete dots like Carter's canvas
    float threshold = 0.10 + cellRand * 0.36;
    float strength = smoothstep(threshold * 0.45, threshold + 0.42, plume);

    if (strength > 0.01) {
      float dotRad = mix(0.14, 0.44, strength);
      float dist = length(local);
      float dotMask = 1.0 - smoothstep(dotRad - 0.09, dotRad + 0.07, dist);

      vec3 dotInk = mix(vec3(0.14, 0.14, 0.15), vec3(0.84, 0.83, 0.80), uDark);
      float peakAlpha = mix(0.58, 0.78, uDark);
      base = mix(base, dotInk, dotMask * peakAlpha * strength);
    }
  }

  gl_FragColor = vec4(base, 1.0);
}
`;

const RING_LIFE = 2100;

export function PaperRippleCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || prefersReducedMotion()) return;

    let disposed = false;
    let cleanupFn: (() => void) | undefined;

    (async () => {
      try {
        const {
          Renderer,
          Program,
          Mesh,
          Triangle,
          RenderTarget,
          Vec2,
          Vec3,
        } = await import("ogl");
        if (disposed || !host.isConnected) return;

        const renderer = new Renderer({
          dpr: Math.min(window.devicePixelRatio || 1, 1.85),
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
        });
        const gl = renderer.gl;
        gl.canvas.className = "paper-ripple-gl";
        gl.canvas.setAttribute("aria-hidden", "true");
        host.innerHTML = "";
        host.appendChild(gl.canvas);

        const geo = new Triangle(gl);
        let fboW = Math.max(64, Math.round(window.innerWidth * 0.25));
        let fboH = Math.max(64, Math.round(window.innerHeight * 0.25));

        let rtA = new RenderTarget(gl, {
          width: fboW,
          height: fboH,
          depth: false,
          stencil: false,
          minFilter: gl.LINEAR,
          magFilter: gl.LINEAR,
        });
        let rtB = new RenderTarget(gl, {
          width: fboW,
          height: fboH,
          depth: false,
          stencil: false,
          minFilter: gl.LINEAR,
          magFilter: gl.LINEAR,
        });

        gl.clearColor(0.5, 0.5, 0.0, 1.0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, rtA.buffer);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bindFramebuffer(gl.FRAMEBUFFER, rtB.buffer);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);

        const isDarkNow = () =>
          document.documentElement.dataset.theme !== "light" ? 1 : 0;

        const wakeProgram = new Program(gl, {
          vertex: VERT,
          fragment: WAKE_FRAG,
          depthTest: false,
          depthWrite: false,
          uniforms: {
            tPrev: { value: rtA.texture },
            uRes: { value: new Vec2(window.innerWidth, window.innerHeight) },
            uSplat: { value: new Vec2(-2, -2) },
            uDir: { value: new Vec2(0, 0) },
            uForce: { value: 0 },
          },
        });
        const wakeMesh = new Mesh(gl, { geometry: geo, program: wakeProgram });

        const ringVecs = Array.from({ length: 6 }, () => new Vec3(0, 0, -1));
        const ringStarts = new Float64Array(6).fill(-1e9);
        let ringCursor = 0;

        const compProgram = new Program(gl, {
          vertex: VERT,
          fragment: COMP_FRAG,
          depthTest: false,
          depthWrite: false,
          uniforms: {
            tWake: { value: rtA.texture },
            uRes: { value: new Vec2(window.innerWidth, window.innerHeight) },
            uDark: { value: isDarkNow() },
            uRings: { value: ringVecs },
          },
        });
        const compMesh = new Mesh(gl, { geometry: geo, program: compProgram });

        let targetDark = isDarkNow();
        let currentDark = targetDark;
        let lastActivity = performance.now();
        let awake = false;

        let ptr = { x: -1, y: -1, ready: false };
        let pendingForce = 0;
        let pendingSplatX = -2;
        let pendingSplatY = -2;
        let pendingDirX = 0;
        let pendingDirY = 0;

        const resize = () => {
          const w = Math.max(1, window.innerWidth);
          const h = Math.max(1, window.innerHeight);
          renderer.setSize(w, h);
          wakeProgram.uniforms.uRes.value.set(w, h);
          compProgram.uniforms.uRes.value.set(w, h);

          fboW = Math.max(64, Math.round(w * 0.25));
          fboH = Math.max(64, Math.round(h * 0.25));
          rtA.setSize(fboW, fboH);
          rtB.setSize(fboW, fboH);
        };
        resize();

        const tick = () => {
          const now = performance.now();
          currentDark += (targetDark - currentDark) * 0.18;
          if (Math.abs(targetDark - currentDark) < 0.002) {
            currentDark = targetDark;
          }
          compProgram.uniforms.uDark.value = currentDark;

          wakeProgram.uniforms.tPrev.value = rtA.texture;
          wakeProgram.uniforms.uSplat.value.set(pendingSplatX, pendingSplatY);
          wakeProgram.uniforms.uDir.value.set(pendingDirX, pendingDirY);
          wakeProgram.uniforms.uForce.value = pendingForce;
          renderer.render({ scene: wakeMesh, target: rtB });
          const tmp = rtA;
          rtA = rtB;
          rtB = tmp;
          pendingForce *= 0.48;
          if (pendingForce < 0.004) pendingForce = 0;

          let activeRings = 0;
          for (let i = 0; i < 6; i++) {
            const elapsed = now - ringStarts[i];
            if (elapsed >= 0 && elapsed <= RING_LIFE) {
              ringVecs[i].z = elapsed / RING_LIFE;
              activeRings++;
            } else {
              ringVecs[i].z = -1;
            }
          }

          compProgram.uniforms.tWake.value = rtA.texture;
          renderer.render({ scene: compMesh });

          const themeSettled = Math.abs(targetDark - currentDark) < 0.003;
          if (
            activeRings === 0 &&
            themeSettled &&
            now - lastActivity > 2500 &&
            awake
          ) {
            awake = false;
            gsap.ticker.remove(tick);
          }
        };

        const wakeLoop = () => {
          lastActivity = performance.now();
          if (!awake && !disposed) {
            awake = true;
            gsap.ticker.add(tick);
          }
        };

        wakeLoop();

        const onMove = (e: PointerEvent) => {
          const w = Math.max(1, window.innerWidth);
          const h = Math.max(1, window.innerHeight);
          const nx = e.clientX / w;
          const ny = 1 - e.clientY / h;
          if (ptr.ready) {
            const dx = nx - ptr.x;
            const dy = ny - ptr.y;
            const speed = Math.hypot(dx, dy);
            if (speed > 0.0009) {
              pendingSplatX = nx;
              pendingSplatY = ny;
              pendingDirX = Math.max(-1, Math.min(1, dx * 20));
              pendingDirY = Math.max(-1, Math.min(1, -dy * 20));
              pendingForce = Math.min(1.0, speed * 32);
              wakeLoop();
            }
          }
          ptr = { x: nx, y: ny, ready: true };
        };

        const onDown = (e: PointerEvent) => {
          const target = e.target as Element | null;
          if (
            target?.closest(
              "a, button, input, select, textarea, summary, [role='button'], [data-handle], [data-no-pulse]"
            )
          ) {
            return;
          }
          ringVecs[ringCursor].set(e.clientX, e.clientY, 0.001);
          ringStarts[ringCursor] = performance.now();
          ringCursor = (ringCursor + 1) % 6;
          wakeLoop();
        };

        const onResize = () => {
          resize();
          wakeLoop();
        };

        const mo = new MutationObserver(() => {
          targetDark = isDarkNow();
          wakeLoop();
        });
        mo.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme"],
        });

        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerdown", onDown, { passive: true });
        window.addEventListener("resize", onResize, { passive: true });

        cleanupFn = () => {
          if (awake) gsap.ticker.remove(tick);
          mo.disconnect();
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerdown", onDown);
          window.removeEventListener("resize", onResize);
          host.innerHTML = "";
        };
      } catch {
        // Static CSS paper surface remains visible if WebGL is unavailable
      }
    })();

    return () => {
      disposed = true;
      cleanupFn?.();
    };
  }, []);

  return (
    <div ref={hostRef} className="paper-ripple-canvas" aria-hidden="true" />
  );
}
