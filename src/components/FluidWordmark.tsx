"use client";

import { useEffect, useRef } from "react";
import { createRenderer } from "@/engine/graphics";
import { nearFooter } from "./nearFooter";

const vertex = /* glsl */ `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0., 1.);
}
`;

// Advect the previous stroke in a small field, keeping the letter mask at display resolution.
const advect = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D field;
uniform vec2 start;
uniform vec2 end;
uniform float dt;
uniform float pressure;
uniform float aspect;
void main() {
  vec2 scale = vec2(aspect, 1.);
  vec2 p = vUv * scale;
  vec2 delta = end - start;
  float t = clamp(dot(p - start, delta) / max(dot(delta, delta), .00001), 0., 1.);
  vec2 r = p - start - t * delta;
  vec2 v = texture2D(field, vUv).xy * 2. - 1.;
  vec4 prior = texture2D(field, vUv - dt * v * .6 / scale);
  vec2 drift = (prior.xy * 2. - 1.) * exp(-3.1 * dt);
  float glow = max(0., prior.z * exp(-2.05 * dt) - dt * .08);
  float saturation = prior.w;
  float falloff = exp(-dot(r, r) * 5.4);
  float paint = pressure * falloff;
  vec2 dir = delta / max(.025, length(delta));
  vec2 normal = vec2(-dir.y, dir.x);
  float bend = dot(normal, r);
  vec2 push = .64 * dir + .73 * vec2(r.y, -r.x) + .27 * sin(p.x * 6.) * normal;
  drift = mix(drift, push, min(1., paint));
  float pigment = .52 + bend * 1.38 + .26 * sin(4.3 * p.x + 3.1 * p.y + dir.y * 4.);
  saturation = mix(saturation, clamp(pigment, 0., 1.), min(1., paint * 2.));
  glow = min(1., glow + (1. - glow) * paint);
  gl_FragColor = vec4(.5 + .5 * drift, glow, saturation);
}
`;

const composite = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D field;
uniform sampler2D letters;
void main() {
  vec2 mask = texture2D(letters, vUv).rg;
  vec4 dye = texture2D(field, vUv);
  float hue = dye.w + .15 * (dye.x - dye.y);
  vec3 violet = vec3(.228, .119, 1.);
  vec3 vermilion = vec3(1., .313, .151);
  vec3 tint = mix(violet, vermilion, smoothstep(.08, .49, hue));
  tint = mix(tint, vec3(1., .81, .73), smoothstep(.67, 1.1, hue) * .88);
  float intensity = smoothstep(.035, .84, dye.z);
  vec3 surface = mix(vec3(.0706), tint, intensity);
  vec3 ink = mix(vec3(.56, .55, .53), surface, mask.r);
  gl_FragColor = vec4(ink, max(mask.r, mask.g));
}
`;

export function FluidWordmark({ text }: { text: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const wrap = wrapRef.current!;
    const footer = wrap.closest("footer") ?? wrap;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const mask = document.createElement("canvas");
    const ctx = mask.getContext("2d");
    if (!ctx) return;
    let disposed = false;
    let teardown: (() => void) | undefined;

    const boot = async () => {
      const [{ Renderer, RenderTarget, Mesh, Program, Triangle, Texture, Vec2 }] =
        await Promise.all([import("ogl"), document.fonts.ready]);
      if (disposed || !wrap.isConnected) return;
      const dpr = Math.min(2, devicePixelRatio, 4096 / Math.max(1, wrap.clientWidth));
      const renderer = createRenderer(Renderer, { dpr, alpha: true, antialias: false });
      if (!renderer) return;
      const gl = renderer.gl;
      const canvas = gl.canvas;
      canvas.className = "fluid-wordmark__canvas";
      const letters = new Texture(gl, { image: mask, generateMipmaps: false, minFilter: gl.LINEAR });
      const geometry = new Triangle(gl);
      const options = { vertex, depthTest: false, depthWrite: false };
      const targets = { width: 288, height: 96, depth: false };
      let read = new RenderTarget(gl, targets);
      let write = new RenderTarget(gl, targets);
      const field = { value: read.texture };
      const start = new Vec2();
      const end = new Vec2();
      const uniforms = {
        field, start: { value: start }, end: { value: end },
        pressure: { value: 0 }, dt: { value: 0 }, aspect: { value: 1 },
      };
      const step = new Mesh(gl, { geometry, program: new Program(gl, {
        ...options, fragment: advect, uniforms,
      }) });
      const print = new Mesh(gl, { geometry, program: new Program(gl, {
        ...options, fragment: composite, uniforms: { field, letters: { value: letters } },
      }) });
      let frame = 0;
      let last = 0;
      let inputAt = 0;
      let pending = false;
      const draw = () => renderer.render({ scene: print });
      const reset = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        pending = false;
        inputAt = 0;
        gl.clearColor(.5, .5, 0, .5);
        renderer.bindFramebuffer(read);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.clearColor(0, 0, 0, 0);
        draw();
      };
      const resize = () => {
        const w = wrap.clientWidth;
        const h = wrap.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h);
        uniforms.aspect.value = w / h;
        const samples = w < 900 ? 2 : dpr;
        mask.width = Math.round(w * samples);
        mask.height = Math.round(h * samples);
        const family = getComputedStyle(wrap.firstElementChild!).fontFamily;
        const size = mask.height;
        ctx.font = `700 ${size}px ${family}`;
        ctx.fontKerning = "normal";
        ctx.letterSpacing = `${-size * .06}px`;
        const m = ctx.measureText(text);
        const sx = (mask.width - 6 * samples) / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft);
        const sy = mask.height * .88 / (m.actualBoundingBoxDescent + m.actualBoundingBoxAscent);
        ctx.setTransform(sx, 0, 0, sy, samples * 3 + m.actualBoundingBoxLeft * sx,
          .055 * mask.height + m.actualBoundingBoxAscent * sy);
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#0f0";
        ctx.lineWidth = 3 * samples / Math.sqrt(sx * sy);
        ctx.strokeText(text, 0, 0);
        ctx.fillStyle = "#f00";
        ctx.fillText(text, 0, 0);
        letters.needsUpdate = true;
        reset();
      };

      const animate = (now: number) => {
        frame = 0;
        if (now - inputAt > 1750 || document.hidden || motion.matches) {
          reset();
          return;
        }
        const elapsed = Math.max(.004, Math.min(.04, (now - last) / 1000));
        last = now;
        const speed = Math.hypot(end.x - start.x, end.y - start.y) / elapsed;
        uniforms.pressure.value = pending ? Math.min(1.4, .48 + speed * .25) : 0;
        uniforms.dt.value = elapsed;
        renderer.render({ scene: step, target: write });
        [read, write] = [write, read];
        field.value = read.texture;
        draw();
        start.copy(end);
        pending = false;
        frame = requestAnimationFrame(animate);
      };
      const paint = (event: PointerEvent) => {
        if (motion.matches) return;
        const box = footer.getBoundingClientRect();
        if (!box.height) return;
        const now = performance.now();
        const x = (event.clientX - box.left) / box.width;
        const y = (box.bottom - event.clientY) / box.height;
        end.set(uniforms.aspect.value * x, .22 + .52 * y);
        if (!inputAt || now - inputAt > 140) start.copy(end);
        pending = true;
        inputAt = now;
        if (!frame) {
          last = now - 16;
          frame = requestAnimationFrame(animate);
        }
      };
      const hide = () => wrap.classList.remove("is-gl-ready");
      const observe = new ResizeObserver(resize);
      observe.observe(wrap);
      wrap.appendChild(canvas);
      resize();
      wrap.classList.add("is-gl-ready");
      canvas.addEventListener("webglcontextlost", hide);
      footer.addEventListener("pointermove", paint, { passive: true });
      footer.addEventListener("pointerdown", paint, { passive: true });
      motion.addEventListener("change", reset);
      teardown = () => {
        cancelAnimationFrame(frame);
        observe.disconnect();
        motion.removeEventListener("change", reset);
        footer.removeEventListener("pointermove", paint);
        footer.removeEventListener("pointerdown", paint);
        canvas.removeEventListener("webglcontextlost", hide);
        hide();
        canvas.remove();
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
    };

    const cancel = nearFooter(() => { void boot(); }, 420);
    return () => {
      disposed = true;
      cancel();
      teardown?.();
    };
  }, [text]);

  return (
    <div ref={wrapRef} className="fluid-wordmark" aria-hidden="true">
      <div className="fluid-wordmark__dom">{text}</div>
    </div>
  );
}
