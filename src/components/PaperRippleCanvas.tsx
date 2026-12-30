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
uniform vec4 uRings[6];
uniform int uRingCount;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

uniform float uScroll;
uniform float uPitch;

float waveAt(vec2 p, vec4 ring) {
  float gap = (ring.z - distance(p, ring.xy)) / uRes.y;
  if (gap < -.055 || gap > .22) return 0.0;
  vec3 offset = abs(gap - vec3(0., .086, .166));
  vec3 crests = 1.0 - smoothstep(vec3(.0), vec3(.055, .042, .03), offset);
  return ring.w * dot(crests, vec3(.86, .48, .24));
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
  for (int i = 0; i < 6; i++) {
    if (i >= uRingCount) break;
    energy += waveAt(center, uRings[i]);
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
          Vec4,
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

        const rings = Array.from({ length: 6 }, () => ({ x: 0, y: 0, start: -Infinity, reach: 0 }));
        const ringVecs = rings.map(() => new Vec4());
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
            uRingCount: { value: 0 },
            uPitch: { value: 6 / dpr },
            uScroll: { value: 0 },
          },
        });
        const compMesh = new Mesh(gl, { geometry: geo, program: compProgram });

        let targetDark = isDarkNow();
        let currentDark = targetDark;
        let lastFrameTime = performance.now();
        let trailUntil = 0;
        let awake = false;
        let tap: PointerEvent | null = null;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
        const suspended = () => document.hidden || reduced.matches || !!document.documentElement.dataset.veilNav;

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

        const clearTrail = () => {
          renderer.bindFramebuffer(rtA);
          gl.clear(gl.COLOR_BUFFER_BIT);
          renderer.bindFramebuffer();
          pendingForce = 0;
          trailUntil = 0;
          ptr.ready = false;
        };

        const stop = () => {
          if (suspended()) tap = null;
          if (!awake) return;
          gsap.ticker.remove(tick);
          awake = false;
          if (trailUntil) clearTrail();
          for (const ring of rings) ring.start = -Infinity;
          gl.clear(gl.COLOR_BUFFER_BIT);
        };

        const advanceTrail = (frames: number, shift: number) => {
          const follow = 1 - Math.pow(.86, frames);
          pendingSplatX += (ptr.x - pendingSplatX) * follow;
          pendingSplatY += (ptr.y - pendingSplatY) * follow;
          wakeProgram.uniforms.uShift.value = shift;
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
        };

        const tick = () => {
          const now = performance.now();
          const dt = Math.min(0.1, Math.max(0.004, (now - lastFrameTime) / 1000));
          lastFrameTime = now;

          const lerpAlpha = 1 - Math.exp(-dt * 14);
          currentDark += (targetDark - currentDark) * lerpAlpha;
          if (Math.abs(targetDark - currentDark) < 0.002) {
            currentDark = targetDark;
          }
          compProgram.uniforms.uDark.value = currentDark;

          const nextScroll = window.scrollY * PARALLAX;
          if (now < trailUntil) advanceTrail(Math.min(3, dt * 60), (nextScroll - scroll) / window.innerHeight);
          else if (trailUntil) clearTrail();
          scroll = nextScroll;
          compProgram.uniforms.uScroll.value = scroll;

          // Pack only live waves. Radius and damping are shared by every dot.
          let activeRings = 0;
          for (const { x, y, start, reach } of rings) {
            const phase = (now - start) / RING_LIFE;
            if (phase >= 1) continue;
            const fade = Math.max(0, (phase - .65) / .35);
            ringVecs[activeRings++].set(x, y, phase * (2 - phase) * reach, 1 - fade * fade);
          }

          if (!activeRings && !trailUntil) return stop();
          compProgram.uniforms.uRingCount.value = activeRings;
          compProgram.uniforms.tWake.value = rtA.texture;
          renderer.render({ scene: compMesh });
        };

        const wakeLoop = () => {
          if (!awake && !disposed && !suspended()) {
            lastFrameTime = performance.now();
            scroll = window.scrollY * PARALLAX;
            awake = true;
            gsap.ticker.add(tick);
          }
        };

        const onMove = (e: PointerEvent) => {
          if (tap && e.pointerId === tap.pointerId && Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) >= 6) {
            tap = null;
          }
          if (e.pointerType === "touch" || suspended()) return;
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
              trailUntil = performance.now() + 1100;
              wakeLoop();
            }
          }
          ptr = { x: nx, y: ny, time: e.timeStamp, ready: true };
        };

        const pulse = (e: PointerEvent) => {
          const now = performance.now();
          if (suspended() || now - lastRing < 80) return;
          // The sticky canvas slides upward when the footer comes into view.
          const bounds = host.getBoundingClientRect();
          const x = (e.clientX - bounds.left) * window.innerWidth / bounds.width;
          const y = (e.clientY - bounds.top) * window.innerHeight / bounds.height;
          if (!(x >= 0 && y >= 0 && x <= window.innerWidth && y <= window.innerHeight)) return;
          const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + window.innerHeight * .08;
          rings[ringCursor] = { x, y, start: now, reach };
          lastRing = now;
          ringCursor = (ringCursor + 1) % rings.length;
          wakeLoop();
        };

        const onDown = (e: PointerEvent) => {
          tap = null;
          if (e.button !== 0 || !e.isPrimary || suspended() || !(e.target instanceof Element)) return;
          if (!e.target.closest(".page-sheet") || e.target.closest(
            "a, button, input, select, textarea, label, summary, [role='button'], [data-handle], [data-work-media], [data-no-pulse], [data-portfolio-cover]"
          )) return;
          // Let scrolling and draggable surfaces claim the gesture first.
          if (e.pointerType === "touch" || e.target.closest("[data-pulse-on-tap], [data-books-stage]")) tap = e;
          else pulse(e);
        };

        const onUp = (e: PointerEvent) => {
          if (tap?.pointerId !== e.pointerId) return;
          if (e.timeStamp - tap.timeStamp < 450 && Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) < 6) {
            pulse(tap);
          }
          tap = null;
        };

        const mo = new MutationObserver(() => {
          if (suspended()) stop();
          targetDark = isDarkNow();
          if (!awake) currentDark = targetDark;
        });
        mo.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme", "data-veil-nav"],
        });

        const controller = new AbortController();
        const events = { passive: true, signal: controller.signal };
        window.addEventListener("pointermove", onMove, events);
        window.addEventListener("pointerdown", onDown, events);
        window.addEventListener("pointerup", onUp, events);
        window.addEventListener("pointercancel", () => { tap = null; }, events);
        window.addEventListener("resize", resize, events);
        document.addEventListener("visibilitychange", stop, events);
        reduced.addEventListener("change", stop, events);

        cleanupFn = () => {
          controller.abort();
          if (awake) gsap.ticker.remove(tick);
          geo.remove();
          compProgram.remove();
          wakeProgram.remove();
          gl.getExtension("WEBGL_lose_context")?.loseContext();
          mo.disconnect();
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
