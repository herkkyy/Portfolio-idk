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
  vec2 vel = (prev.xy * 2.0 - 1.0) * 0.935;
  float energy = prev.z * 0.942;

  if (uForce > 0.001) {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = vUv - uSplat;
    p.x *= aspect;

    vec2 fwd = length(uDir) > 0.001 ? normalize(uDir) : vec2(1.0, 0.0);
    vec2 perp = vec2(-fwd.y, fwd.x);
    float along = dot(p, fwd) / 0.135;
    float across = dot(p, perp) / 0.072;
    float falloff = exp(-(along * along + across * across) * 2.35);

    vel = clamp(vel + uDir * (falloff * uForce * 0.65), vec2(-1.0), vec2(1.0));
    energy = clamp(energy + falloff * uForce * 0.85, 0.0, 1.0);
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

float ringEnergy(vec2 px, vec3 r, float maxRad) {
  if (r.z < 0.0 || r.z > 1.0) return 0.0;
  float prog = 1.0 - pow(1.0 - r.z, 2.25);
  float rad = prog * maxRad;
  float d = length(px - r.xy);

  float front = exp(-pow((d - rad) / 17.0, 2.0));
  float tailSpan = max(36.0, rad * 0.34);
  float tail = smoothstep(rad - tailSpan, rad, d) * step(d, rad) * 0.30;
  float fade = (1.0 - smoothstep(0.55, 1.0, r.z)) * smoothstep(0.0, 0.04, r.z);
  return (front + tail) * fade;
}

void main() {
  vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
  vec4 wk = texture2D(tWake, vUv);
  vec2 wakeVel = wk.xy * 2.0 - 1.0;
  float wakeAmt = wk.z;

  // Refract the folded archival sheet coordinates along the cursor wake
  vec2 sp = px + wakeVel * 28.0;

  float grain = (hash12(floor(sp * 0.5)) - 0.5) * 0.024;
  float fineGrain = (hash12(sp * 0.91) - 0.5) * 0.014;

  // Subtle print-shop fold creases (two wavy horizontal creases + one vertical center fold)
  float hFoldA = exp(-pow((sp.y - uRes.y * 0.34 + sin(sp.x * 0.0042) * 5.0) * 0.16, 2.0));
  float hFoldB = exp(-pow((sp.y - uRes.y * 0.71 + cos(sp.x * 0.0036) * 5.5) * 0.16, 2.0));
  float vFold = exp(-pow((sp.x - uRes.x * 0.50 + sin(sp.y * 0.004) * 4.0) * 0.15, 2.0));
  float crease = (hFoldA + hFoldB) * 0.015 - vFold * 0.013;

  vec3 darkBase = vec3(0.118, 0.118, 0.122);
  vec3 lightBase = vec3(0.953, 0.941, 0.906);
  vec3 base = mix(lightBase, darkBase, uDark) + grain + fineGrain + crease * mix(-1.0, 1.0, uDark);

  // Sum comet-tail click shockwaves + cursor wake into a 45-degree halftone dot screen
  float maxRad = length(uRes) * 0.84;
  float wave = 0.0;
  for (int i = 0; i < 6; i++) {
    wave += ringEnergy(px, uRings[i], maxRad);
  }

  float plume = clamp(wave + wakeAmt * 0.52, 0.0, 1.25);

  if (plume > 0.006) {
    float pitch = 6.0;
    mat2 rot45 = mat2(0.70710678, -0.70710678, 0.70710678, 0.70710678);
    vec2 rpx = rot45 * sp;
    vec2 cell = floor(rpx / pitch);
    vec2 local = fract(rpx / pitch) - 0.5;
    float jitter = hash12(cell);

    float density = clamp(plume * (0.62 + 0.58 * jitter), 0.0, 1.0);
    float dotRad = 0.43 * smoothstep(0.08, 0.92, density);
    float dotMask = 1.0 - smoothstep(dotRad - 0.10, dotRad + 0.06, length(local));

    vec3 dotInk = mix(vec3(0.11, 0.11, 0.12), vec3(0.92, 0.91, 0.88), uDark);
    float alpha = dotMask * mix(0.24, 0.34, uDark) * clamp(plume * 1.15, 0.0, 1.0);
    base = mix(base, dotInk, alpha);
  }

  gl_FragColor = vec4(base, 1.0);
}
`;

const RING_LIFE = 1900;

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
          dpr: Math.min(window.devicePixelRatio || 1, 1.75),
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

        // Clear both FBOs to neutral (0.5, 0.5, 0.0) so initial frame has zero displacement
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

          // Pass 1: step cursor wake ping-pong FBO
          wakeProgram.uniforms.tPrev.value = rtA.texture;
          wakeProgram.uniforms.uSplat.value.set(pendingSplatX, pendingSplatY);
          wakeProgram.uniforms.uDir.value.set(pendingDirX, pendingDirY);
          wakeProgram.uniforms.uForce.value = pendingForce;
          renderer.render({ scene: wakeMesh, target: rtB });
          const tmp = rtA;
          rtA = rtB;
          rtB = tmp;
          pendingForce *= 0.45;
          if (pendingForce < 0.004) pendingForce = 0;

          // Update click shockwave rings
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

          // Pass 2: composite folded stock + halftone shockwaves
          compProgram.uniforms.tWake.value = rtA.texture;
          renderer.render({ scene: compMesh });

          const themeSettled = Math.abs(targetDark - currentDark) < 0.003;
          if (
            activeRings === 0 &&
            themeSettled &&
            now - lastActivity > 2150 &&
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

        // Render initial resting paper stock immediately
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
            if (speed > 0.0012) {
              pendingSplatX = nx;
              pendingSplatY = ny;
              pendingDirX = Math.max(-1, Math.min(1, dx * 18));
              pendingDirY = Math.max(-1, Math.min(1, -dy * 18));
              pendingForce = Math.min(1.0, speed * 26);
              wakeLoop();
            }
          }
          ptr = { x: nx, y: ny, ready: true };
        };

        const onDown = (e: PointerEvent) => {
          const target = e.target as Element | null;
          if (
            target?.closest(
              "a, button, input, select, textarea, summary, [role='button'], [data-no-pulse]"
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
