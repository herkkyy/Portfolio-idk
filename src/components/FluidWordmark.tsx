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

// RG carries velocity, B pressure. Packing these values
// together keeps the projection passes on the same two small render targets.
const fieldShader = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D field;
uniform vec2 pixel;
const float zero = 128. / 255.;
vec4 sampleAt(vec2 offset) {
  return texture2D(field, vUv + offset * pixel) - zero;
}
`;

const advect = fieldShader + /* glsl */ `
uniform vec2 start;
uniform vec2 end;
uniform float dt;
uniform vec2 impulse;
uniform float aspect;
void main() {
  vec2 scale = vec2(aspect, 1.);
  vec4 local = sampleAt(vec2(0.));
  vec2 source = vUv - local.xy * dt * 4. / scale;
  vec2 flow = texture2D(field, source).xy - zero;
  flow *= exp(-dt * 1.9);

  vec2 travel = end - start;
  float distance = length(travel);
  vec2 dir = distance > .0001 ? travel / distance : vec2(1., 0.);
  vec2 r = vUv * scale - start;
  r -= dir * clamp(dot(r, dir), 0., distance);
  float radius = aspect * .127;
  float weight = max(0., 1. - length(r) / radius);
  flow += impulse * weight * weight;
  flow /= max(1., length(flow) * 2.1);
  gl_FragColor = vec4(flow, local.z * .9, 0.) + zero;
}
`;

const solve = fieldShader + /* glsl */ `
void main() {
  vec4 l = sampleAt(vec2(-1., 0.)), r = sampleAt(vec2(1., 0.));
  vec4 b = sampleAt(vec2(0., -1.)), t = sampleAt(vec2(0., 1.));
  vec4 cell = sampleAt(vec2(0.));
  float divergence = (r.x - l.x + t.y - b.y) * .5;
  float pressure = (l.z + r.z + t.z + b.z - divergence) * .25;
  gl_FragColor = vec4(cell.xy, pressure, 0.) + zero;
}
`;

const project = fieldShader + /* glsl */ `
void main() {
  vec4 cell = sampleAt(vec2(0.));
  vec2 dx = vec2(1., 0.);
  vec2 dy = dx.yx;
  vec2 slope = vec2(sampleAt(dx).z - sampleAt(-dx).z, sampleAt(dy).z - sampleAt(-dy).z);
  cell.xy -= .5 * slope;
  vec2 border = min(vUv, 1. - vUv) / pixel;
  cell.xy *= smoothstep(vec2(0.), vec2(1.8), border);
  gl_FragColor = cell + zero;
}
`;

const composite = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D field;
uniform sampler2D letters;
void main() {
  vec2 mask = texture2D(letters, vUv).rg;
  vec2 velocity = (texture2D(field, vUv).xy - 128. / 255.) * 2.;
  float speed = length(velocity);
  float horizontal = velocity.x * velocity.x / max(.0001, dot(velocity, velocity));
  vec3 tint = mix(vec3(.227, .122, 1.), vec3(1., .357, .18), horizontal);
  tint = mix(tint, vec3(.953, .941, .906), .6 * smoothstep(.38, 1.04, speed));
  float intensity = smoothstep(.02, .19, speed);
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
      const targets = {
        width: 160, height: 30, depth: false,
        ...("RGBA16F" in gl && gl.getExtension("EXT_color_buffer_float")
          ? { type: gl.HALF_FLOAT, internalFormat: gl.RGBA16F } : {}),
      };
      let read = new RenderTarget(gl, targets);
      let write = new RenderTarget(gl, targets);
      const field = { value: read.texture };
      const start = new Vec2();
      const end = new Vec2();
      const uniforms = {
        field, start: { value: start }, end: { value: end },
        pixel: { value: new Vec2(1 / targets.width, 1 / targets.height) },
        impulse: { value: new Vec2() }, dt: { value: 0 }, aspect: { value: 1 },
      };
      const pass = (fragment: string) => new Mesh(gl, { geometry, program: new Program(gl, {
        ...options, fragment, uniforms,
      }) });
      const transport = pass(advect);
      const pressure = pass(solve);
      const projection = pass(project);
      const advance = (scene: typeof transport) => {
        renderer.render({ scene, target: write });
        [read, write] = [write, read];
        field.value = read.texture;
      };
      const print = new Mesh(gl, { geometry, program: new Program(gl, {
        ...options, fragment: composite, uniforms: { field, letters: { value: letters } },
      }) });
      let frame = 0;
      let last = 0;
      let inputAt = 0;
      let pending = false;
      let previousY = 0;
      let pointerY = 0;
      const draw = () => renderer.render({ scene: print });
      const reset = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        pending = false;
        inputAt = 0;
        gl.clearColor(128 / 255, 128 / 255, 128 / 255, 1);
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
        ctx.font = `800 ${size}px ${family}`;
        ctx.fontKerning = "none";
        const tracking = "letterSpacing" in ctx ? -size * .043 : 0;
        ctx.letterSpacing = `${tracking}px`;
        const m = ctx.measureText(text);
        // WebKit can report the advance including negative trailing tracking as the ink width.
        const hasInkBounds = m.actualBoundingBoxRight !== m.width || m.actualBoundingBoxLeft !== 0;
        const width = hasInkBounds ? m.actualBoundingBoxRight + m.actualBoundingBoxLeft : m.width - tracking;
        const sx = (mask.width - 6 * samples) / width;
        const sy = mask.height * .88 / (m.actualBoundingBoxDescent + m.actualBoundingBoxAscent);
        ctx.setTransform(sx, 0, 0, sy, samples * 3 + m.actualBoundingBoxLeft * sx,
          .072 * mask.height + m.actualBoundingBoxAscent * sy);
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#0f0";
        const stroke = (w < 760 ? 2 : 3) * samples;
        ctx.lineWidth = stroke / sx;
        const offset = Math.max(0, stroke / sy - ctx.lineWidth) / 2;
        ctx.strokeText(text, 0, -offset);
        ctx.strokeText(text, 0, offset);
        ctx.fillStyle = "#f00";
        ctx.fillText(text, 0, 0);
        letters.needsUpdate = true;
        reset();
      };

      let inView = false;
      let timer = 0;
      let sweepStart = 0;
      let reverse = true;
      const scheduleSweep = (delay: number) => {
        clearTimeout(timer);
        if (!inView || motion.matches || document.hidden) return;
        timer = window.setTimeout(() => {
          sweepStart = performance.now();
          reverse = !reverse;
          if (!frame) frame = requestAnimationFrame(animate);
        }, delay);
      };

      const animate = (now: number) => {
        frame = 0;
        if (document.hidden || motion.matches) {
          reset();
          return;
        }
        if (!pending && now - last < 14) {
          frame = requestAnimationFrame(animate);
          return;
        }
        if (sweepStart) {
          const progress = Math.max(0, Math.min(1, (now - sweepStart) / 2200));
          const t = .5 - .5 * Math.cos(progress * Math.PI);
          end.set(uniforms.aspect.value * (.02 + .96 * (reverse ? 1 - t : t)),
            .52 + .2 * Math.sin(3 * Math.PI * t));
          if (!pending && now - inputAt > 140) start.copy(end);
          inputAt = now;
          pending = true;
          if (progress === 1) {
            sweepStart = 0;
            scheduleSweep(4000);
          }
        }
        if (now - inputAt > 1850) {
          reset();
          return;
        }
        const elapsed = Math.max(.004, Math.min(.04, (now - last) / 1000));
        last = now;
        const dx = end.x - start.x;
        const dy = sweepStart ? end.y - start.y : pointerY - previousY;
        const aspect = uniforms.aspect.value;
        const displacement = Math.hypot(dx / aspect, dy);
        const impulse = uniforms.impulse.value;
        if (!pending) impulse.set(0, 0);
        else if (displacement < .0001) impulse.set(.1, 0);
        else {
          const gain = Math.min(.62 / displacement, 22);
          impulse.set(dx / aspect * gain, dy * gain);
        }
        previousY = pointerY;
        uniforms.dt.value = elapsed;
        advance(transport);
        for (let i = 0; i < 4; i++) advance(pressure);
        advance(projection);
        draw();
        start.copy(end);
        pending = false;
        frame = requestAnimationFrame(animate);
      };
      const paint = (event: PointerEvent) => {
        if (motion.matches || document.hidden) return;
        const box = wrap.getBoundingClientRect();
        if (!box.height) return;
        const now = performance.now();
        const x = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width));
        const y = (box.bottom - event.clientY) / box.height;
        end.set(uniforms.aspect.value * x, Math.max(.22, Math.min(.71, y)));
        pointerY = y;
        if (sweepStart || !inputAt || now - inputAt > 140) {
          start.copy(end);
          previousY = pointerY;
        }
        sweepStart = 0;
        scheduleSweep(6000);
        pending = true;
        inputAt = now;
        if (!frame) {
          last = now - 16;
          frame = requestAnimationFrame(animate);
        }
      };
      const refresh = () => {
        sweepStart = 0;
        reset();
        scheduleSweep(600);
      };
      const edge = document.querySelector("[data-sheet-edge]");
      const visible = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        refresh();
      }, { rootMargin: edge ? "150% 0px -25px" : "0px" });
      visible.observe(edge ?? wrap);
      const hide = () => wrap.classList.remove("is-gl-ready");
      const observe = new ResizeObserver(resize);
      observe.observe(wrap);
      wrap.appendChild(canvas);
      resize();
      wrap.classList.add("is-gl-ready");
      canvas.addEventListener("webglcontextlost", hide);
      footer.addEventListener("pointermove", paint, { passive: true });
      footer.addEventListener("pointerdown", paint, { passive: true });
      motion.addEventListener("change", refresh);
      document.addEventListener("visibilitychange", refresh);
      teardown = () => {
        cancelAnimationFrame(frame);
        observe.disconnect();
        visible.disconnect();
        clearTimeout(timer);
        motion.removeEventListener("change", refresh);
        document.removeEventListener("visibilitychange", refresh);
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
