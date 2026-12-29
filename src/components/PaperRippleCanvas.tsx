"use client";

import { createRenderer } from "@/engine/graphics";
import { afterHomeCover } from "@/engine/afterHomeCover";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { isTouch, prefersReducedMotion } from "@/engine/env";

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
uniform float uFrame;
uniform vec2 uTexel;
uniform float uShift;

void main() {
  vec2 uv = vUv - vec2(0.0, uShift);
  float previous = texture2D(tPrev, uv).r;
  float bleed = texture2D(tPrev, uv + vec2(uTexel.x, 0.0)).r
              + texture2D(tPrev, uv - vec2(uTexel.x, 0.0)).r
              + texture2D(tPrev, uv + vec2(0.0, uTexel.y)).r
              + texture2D(tPrev, uv - vec2(0.0, uTexel.y)).r;
  float energy = mix(previous, bleed * .25, 1.0 - pow(.4, uFrame)) * pow(.94, uFrame);
  if (uForce > 0.0) {
    vec2 p = (vUv - uSplat) * vec2(uRes.x / uRes.y, 1.0);
    vec2 dir = uDir / max(length(uDir), .001);
    vec2 delta = p - .65 * dot(p, dir) * dir;
    float radius = .085 * (1.0 + .15 * uForce);
    energy += .1 * uFrame * uForce * exp(-dot(delta, delta) / (radius * radius));
  }
  gl_FragColor = vec4(min(energy, 1.0), 0.0, 0.0, 1.0);
}
`;

const COMP_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D tWake;
uniform vec2 uRes;
uniform float uDark;
uniform vec3 uRings[6];
uniform float uHasRing;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

uniform float uScroll;
uniform float uPitch;

float waveAt(vec2 p, vec3 ring) {
  if (ring.z < 0.0) return 0.0;
  float reach = length(max(ring.xy, uRes - ring.xy)) / uRes.y + .08;
  float radius = ring.z * (2.0 - ring.z) * reach;
  float gap = radius - distance(p, ring.xy) / uRes.y;
  float crest = exp(-400.0 * gap * gap);
  float tail = step(0.0, gap) * (1.0 - smoothstep(0.0, .28, gap));
  float fade = max(0.0, (ring.z - .7) / .3);
  return .85 * (crest + .14 * tail) * (1.0 - fade * fade);
}

void main() {
  vec2 screen = vec2(vUv.x, 1.0 - vUv.y) * uRes;
  mat2 lattice = mat2(.70710678, -.70710678, .70710678, .70710678);
  vec2 grid = lattice * (screen + vec2(0.0, uScroll)) / uPitch;
  vec2 local = fract(grid) - .5;
  gl_FragColor = vec4(0.0);
  if (dot(local, local) > .13) return;

  // Sample once at each cell's center so a passing wave switches the whole dot together.
  vec2 center = screen - (local * lattice) * uPitch;
  vec2 uv = center / uRes;
  float energy = texture2D(tWake, vec2(uv.x, 1.0 - uv.y)).r;
  if (uHasRing > .5) {
    for (int i = 0; i < 6; i++) energy += waveAt(center, uRings[i]);
  }
  if (energy < .06 + .85 * hash12(floor(grid))) return;
  float ink = 1.0 - smoothstep(.27, .36, length(local));
  vec3 color = mix(vec3(.13, .13, .14), vec3(.86, .85, .82), uDark);
  gl_FragColor = vec4(color, ink * mix(.38, .48, uDark));
}
`;

const RING_LIFE = 1900;
const PARALLAX = .06;
const bufferSize = (size: number) => Math.max(8, Math.ceil(size / 8));

export function PaperRippleCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || prefersReducedMotion()) return;

    let disposed = false;
    let cleanupFn: (() => void) | undefined;
    let startTimer: ReturnType<typeof setTimeout> | null = null;

    const mountShader = async () => {
      if (prefersReducedMotion()) return;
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

        const touchMode = isTouch();
        const dpr = Math.min(window.devicePixelRatio || 1, touchMode ? 1 : window.innerWidth > 1920 ? 1.25 : 1.5);
        const renderer = createRenderer(Renderer, {
          dpr,
          alpha: true,
          premultipliedAlpha: false,
          antialias: false,
          depth: false,
          stencil: false,
        });
        if (!renderer) return;
        const gl = renderer.gl;
        gl.canvas.className = "paper-ripple-gl";
        gl.canvas.setAttribute("aria-hidden", "true");
        host.innerHTML = "";
        host.appendChild(gl.canvas);

        const geo = new Triangle(gl);
        let fboW = bufferSize(window.innerWidth);
        let fboH = bufferSize(window.innerHeight);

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

        gl.clearColor(0, 0, 0, 0);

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
            uFrame: { value: 1 },
            uTexel: { value: new Vec2(1 / fboW, 1 / fboH) },
            uShift: { value: 0 },
          },
        });
        const wakeMesh = new Mesh(gl, { geometry: geo, program: wakeProgram });

        const ringVecs = Array.from({ length: 6 }, () => new Vec3(0, 0, -1));
        const ringStarts = new Float64Array(6).fill(-1e9);
        let ringCursor = 0;
        let lastRing = -Infinity;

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
            uHasRing: { value: 0 },
            uPitch: { value: 6 / dpr },
            uScroll: { value: 0 },
          },
        });
        const compMesh = new Mesh(gl, { geometry: geo, program: compProgram });

        let targetDark = isDarkNow();
        let currentDark = targetDark;
        let lastFrameTime = performance.now();
        let lastActivity = lastFrameTime;
        let awake = false;

        let scroll = window.scrollY * PARALLAX;
        let ptr = { x: -1, y: -1, time: 0, ready: false };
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

          fboW = bufferSize(w);
          fboH = bufferSize(h);
          wakeProgram.uniforms.uTexel.value.set(1 / fboW, 1 / fboH);
          rtA.setSize(fboW, fboH);
          rtB.setSize(fboW, fboH);
        };
        resize();

        const tick = () => {
          const now = performance.now();
          const dt = Math.min(0.1, Math.max(0.004, (now - lastFrameTime) / 1000));
          lastFrameTime = now;

          // Time-based easing so dark <-> light transitions finish smoothly regardless of FPS
          const lerpAlpha = 1 - Math.exp(-dt * 14);
          currentDark += (targetDark - currentDark) * lerpAlpha;
          if (Math.abs(targetDark - currentDark) < 0.002) {
            currentDark = targetDark;
          }
          compProgram.uniforms.uDark.value = currentDark;

          const frames = Math.min(3, dt * 60);
          const follow = 1 - Math.pow(.86, frames);
          pendingSplatX += (ptr.x - pendingSplatX) * follow;
          pendingSplatY += (ptr.y - pendingSplatY) * follow;
          const nextScroll = window.scrollY * PARALLAX;
          wakeProgram.uniforms.uShift.value = (nextScroll - scroll) / window.innerHeight;
          scroll = nextScroll;
          compProgram.uniforms.uScroll.value = scroll;
          wakeProgram.uniforms.tPrev.value = rtA.texture;
          wakeProgram.uniforms.uSplat.value.set(pendingSplatX, pendingSplatY);
          wakeProgram.uniforms.uDir.value.set(pendingDirX, pendingDirY);
          wakeProgram.uniforms.uFrame.value = frames;
          wakeProgram.uniforms.uForce.value = pendingForce;
          renderer.render({ scene: wakeMesh, target: rtB });
          const tmp = rtA;
          rtA = rtB;
          rtB = tmp;
          pendingForce *= Math.pow(.82, frames);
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

          compProgram.uniforms.uHasRing.value = activeRings;
          compProgram.uniforms.tWake.value = rtA.texture;
          renderer.render({ scene: compMesh });

          const themeSettled = Math.abs(targetDark - currentDark) < 0.003;
          if (
            activeRings === 0 &&
            themeSettled &&
            now - lastActivity > 1100 &&
            awake
          ) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, rtA.buffer);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.clear(gl.COLOR_BUFFER_BIT);
            awake = false;
            gsap.ticker.remove(tick);
          }
        };

        const wakeLoop = () => {
          lastActivity = performance.now();
          if (!awake && !disposed && !document.hidden && !prefersReducedMotion()) {
            lastFrameTime = lastActivity;
            scroll = window.scrollY * PARALLAX;
            awake = true;
            gsap.ticker.add(tick);
          }
        };

        const onMove = (e: PointerEvent) => {
          if (e.target instanceof Element && e.target.closest("[data-portfolio-cover], [data-no-wake]")) {
            ptr.ready = false;
            return;
          }
          const w = Math.max(1, window.innerWidth);
          const h = Math.max(1, window.innerHeight);
          const nx = e.clientX / w;
          const ny = 1 - e.clientY / h;
          if (!ptr.ready || !awake) {
            pendingSplatX = nx;
            pendingSplatY = ny;
          }
          if (ptr.ready) {
            const dx = (nx - ptr.x) * w;
            const dy = (ny - ptr.y) * h;
            const distance = Math.hypot(dx, dy);
            if (distance > .5) {
              const speed = distance / Math.max(1, e.timeStamp - ptr.time);
              pendingDirX += (dx / distance - pendingDirX) * .2;
              pendingDirY += (dy / distance - pendingDirY) * .2;
              pendingForce = Math.min(.35, pendingForce + speed * .05);
              wakeLoop();
            }
          }
          ptr = { x: nx, y: ny, time: e.timeStamp, ready: true };
        };

        const onDown = (e: PointerEvent) => {
          const target = e.target as Element | null;
          const now = performance.now();
          if (
            e.button !== 0 || now - lastRing < 150 ||
            target?.closest(
              "a, button, input, select, textarea, label, summary, [role='button'], [data-handle], [data-no-pulse], [data-lab], [data-portfolio-cover]"
            )
          ) {
            return;
          }
          ringVecs[ringCursor].set(e.clientX, e.clientY, 0.001);
          lastRing = ringStarts[ringCursor] = now;
          ringCursor = (ringCursor + 1) % 6;
          wakeLoop();
        };

        const onResize = () => {
          resize();
          wakeLoop();
        };

        const mo = new MutationObserver(() => {
          targetDark = isDarkNow();
          if (!awake) currentDark = targetDark;
        });
        mo.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme"],
        });

        let tapDownX = 0;
        let tapDownY = 0;
        let tapDownAt = 0;

        const onTouchStart = (e: PointerEvent) => {
          tapDownX = e.clientX;
          tapDownY = e.clientY;
          tapDownAt = performance.now();
        };

        const onTouchEnd = (e: PointerEvent) => {
          if (
            performance.now() - tapDownAt < 280 &&
            Math.hypot(e.clientX - tapDownX, e.clientY - tapDownY) < 10
          ) {
            onDown(e);
          }
        };

        if (!touchMode) {
          window.addEventListener("pointermove", onMove, { passive: true });
          window.addEventListener("pointerdown", onDown, { passive: true });
        } else {
          // On touch screens, avoid waking the 2-pass FBO during drag-scrolling; ripple only on stationary taps
          window.addEventListener("pointerdown", onTouchStart, { passive: true });
          window.addEventListener("pointerup", onTouchEnd, { passive: true });
        }
        window.addEventListener("resize", onResize, { passive: true });

        cleanupFn = () => {
          if (awake) gsap.ticker.remove(tick);
          geo.remove();
          compProgram.remove();
          wakeProgram.remove();
          gl.getExtension("WEBGL_lose_context")?.loseContext();
          mo.disconnect();
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerdown", onDown);
          window.removeEventListener("pointerdown", onTouchStart);
          window.removeEventListener("pointerup", onTouchEnd);
          window.removeEventListener("resize", onResize);
          host.innerHTML = "";
        };
      } catch {
        // Static CSS surface remains active if WebGL is unavailable
      }
    };

    let removeVeilListener: (() => void) | null = null;

    const waitVeilAndBoot = () => {
      if (disposed) return;
      if (document.documentElement.classList.contains("is-veil-done")) {
        mountShader();
        return;
      }
      const onDone = () => {
        removeVeilListener?.();
        removeVeilListener = null;
        if (startTimer) clearTimeout(startTimer);
        mountShader();
      };
      window.addEventListener("rh:veil-done", onDone, { once: true });
      removeVeilListener = () =>
        window.removeEventListener("rh:veil-done", onDone);
      // Fallback ensures background shader mounts even if an embedded view bypasses boot
      startTimer = setTimeout(onDone, 2800);
    };

    const cancelMount = afterHomeCover(waitVeilAndBoot, 520);

    return () => {
      disposed = true;
      cancelMount?.();
      removeVeilListener?.();
      if (startTimer) clearTimeout(startTimer);
      cleanupFn?.();
    };
  }, []);

  return (
    <div ref={hostRef} className="paper-ripple-canvas" aria-hidden="true" />
  );
}
