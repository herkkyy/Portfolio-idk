"use client";

import { createRenderer } from "@/engine/graphics";

import { nearFooter } from "./nearFooter";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { isTouch } from "@/engine/env";

const PALM = 6;
const CAPSULES = 21;
const GLYPH_COLUMNS = 16;
const GLYPH_ROWS = 6;

const SOURCE_CORPUS = [
  "CREATE TABLE stock_opnames(id BIGINT PRIMARY KEY,warehouse_id BIGINT REFERENCES warehouses(id),opname_number VARCHAR(32) UNIQUE,status VARCHAR(16));",
  "CREATE TABLE stock_adjustment_logs(id BIGINT PRIMARY KEY,stock_opname_id BIGINT,product_id BIGINT,location_id BIGINT,adjustment_qty INT,created_at TIMESTAMP);",
  "DB::transaction(function()use($inbound,$qc){$slot=ProductLocation::lockForUpdate()->findOrFail($inbound->slot_id);$slot->increment('qty_stored',$qc->accepted);});",
  "export function guardMedicalScope(prompt:string){return{system:'ObatIn OTC Scope: cite verifiable BPOM dosage ranges; escalate red-flag symptoms immediately.'};}",
  "SELECT p.sku,w.code,SUM(pl.qty_stored)AS on_hand FROM products p JOIN product_locations pl ON pl.product_id=p.id GROUP BY p.sku,w.code HAVING SUM(pl.qty_stored)<MIN(p.min_stock);",
  "gsap.timeline({defaults:{ease:'expo.out'}}).to(hands,{reach:1,duration:2.1});//RizkyAnandaHerly::InformationSystems::TelkomUniversity::Bandung",
].join("");

const VERT = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const SHAPE_FRAG = /* glsl */ `
precision highp float;
uniform vec4 capsuleA[${CAPSULES * 2}];
uniform vec4 capsuleB[${CAPSULES * 2}];
uniform vec2 view;
varying vec2 vUv;

float capsule(vec3 p, vec4 a, vec4 b) {
  vec3 pa = p - a.xyz;
  vec3 ba = b.xyz - a.xyz;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(a.w, b.w, h);
}

float smoothUnion(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

float scene(vec3 p) {
  float palm = 1e3;
  float fingers = 1e3;
  if (p.x < 0.0) {
    for (int i = 0; i < ${PALM}; i++) {
      palm = smoothUnion(palm, capsule(p, capsuleA[i], capsuleB[i]), 0.2);
    }
    for (int i = ${PALM}; i < ${CAPSULES}; i++) {
      fingers = min(fingers, capsule(p, capsuleA[i], capsuleB[i]));
    }
  } else {
    for (int i = 0; i < ${PALM}; i++) {
      palm = smoothUnion(palm, capsule(p, capsuleA[${CAPSULES} + i], capsuleB[${CAPSULES} + i]), 0.2);
    }
    for (int i = ${PALM}; i < ${CAPSULES}; i++) {
      fingers = min(fingers, capsule(p, capsuleA[${CAPSULES} + i], capsuleB[${CAPSULES} + i]));
    }
  }
  return smoothUnion(palm, fingers, 0.09);
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.012, -0.012);
  return normalize(
    e.xyy * scene(p + e.xyy) +
    e.yyx * scene(p + e.yyx) +
    e.yxy * scene(p + e.yxy) +
    e.xxx * scene(p + e.xxx)
  );
}

void main() {
  vec3 p = vec3((vUv - 0.5) * view, 3.0);
  for (int i = 0; i < 32; i++) {
    float d = scene(p);
    if (d < 0.004) {
      vec3 n = normalAt(p);
      float light = max(dot(n, normalize(vec3(-0.15, 0.35, 0.92))), 0.0) * smoothstep(0.0, 0.3, n.z);
      light *= mix(0.5, 1.0, smoothstep(-0.7, 0.25, p.z));
      gl_FragColor = vec4(0.1 + 0.9 * light, 1.0, 0.0, 1.0);
      return;
    }
    p.z -= d;
    if (p.z < -3.0) break;
  }
  gl_FragColor = vec4(0.0);
}
`;

const TYPE_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D shape;
uniform sampler2D glyphs;
uniform sampler2D letters;
uniform vec2 grid;
uniform vec2 cell;
uniform vec2 glyphGrid;
uniform vec2 letterGrid;
uniform float roll;
uniform vec3 pointer;
uniform vec3 colour;
uniform vec3 paper;

void main() {
  vec2 at = gl_FragCoord.xy / cell;
  vec2 id = floor(at);
  vec4 lit = texture2D(shape, (id + 0.5) / grid);
  if (lit.g < 0.5) {
    gl_FragColor = vec4(0.0);
    return;
  }
  float letter = floor(texture2D(letters, fract((id - vec2(0.0, roll) + 0.5) / letterGrid)).r * 255.0 + 0.5);
  vec2 place = vec2(mod(letter, glyphGrid.x), floor(letter / glyphGrid.x));
  vec2 inside = fract(at);
  float ink = texture2D(glyphs, (place + vec2(inside.x, 1.0 - inside.y)) / glyphGrid).a;

  float near = pointer.z * (1.0 - smoothstep(0.0, 1.0, distance((id + 0.5) * cell, pointer.xy) / (grid.y * cell.y * 0.32)));
  float alpha = ink * max(step(0.18, lit.r) * (0.65 + 0.35 * smoothstep(0.2, 0.7, lit.r)), near);
  vec3 tint = mix(colour, paper, smoothstep(0.45, 0.95, lit.r) * 0.55);
  gl_FragColor = vec4(mix(tint, paper, near) * alpha, alpha);
}
`;

type V3 = readonly [number, number, number];

const plus = (a: V3, b: V3, k = 1): V3 => [
  a[0] + b[0] * k,
  a[1] + b[1] * k,
  a[2] + b[2] * k,
];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: V3): V3 => plus([0, 0, 0], a, 1 / Math.sqrt(dot(a, a)));
const turn = (v: V3, axis: V3, angle: number): V3 =>
  plus(
    plus(
      plus([0, 0, 0], v, Math.cos(angle)),
      cross(axis, v),
      Math.sin(angle)
    ),
    axis,
    dot(axis, v) * (1 - Math.cos(angle))
  );

const FINGERS = [
  { across: 0.36, length: 1.0, radius: 0.122, fan: 0.16 },
  { across: 0.12, length: 1.12, radius: 0.128, fan: 0.05 },
  { across: -0.12, length: 1.04, radius: 0.122, fan: -0.06 },
  { across: -0.35, length: 0.8, radius: 0.104, fan: -0.18 },
] as const;

interface HandPose {
  drop: number;
  slope: number;
  tilt: number;
  curl: readonly [number, number, number, number];
  tip: readonly [number, number];
}

function handCapsules(pose: HandPose): [V3, number, V3, number][] {
  const forward: V3 = [Math.cos(pose.drop), Math.sin(pose.drop), 0];
  const up: V3 = [-forward[1], forward[0], 0];
  const back = unit(
    plus(
      plus([0, 0, 0], up, Math.cos(pose.tilt)),
      [0, 0, 1],
      Math.sin(pose.tilt)
    )
  );
  const side = cross(forward, back);
  const wrist: V3 = [0, 0, 0];
  const list: [V3, number, V3, number][] = [];

  const arm: V3 = [-Math.cos(pose.slope), -Math.sin(pose.slope), 0];
  const swell = plus(wrist, arm, 2.1);
  list.push([wrist, 0.29, swell, 0.43], [swell, 0.43, plus(swell, arm, 7), 0.5]);

  const knuckles = FINGERS.map((f) =>
    plus(plus(wrist, forward, 0.98 - Math.abs(f.across) * 0.25), side, f.across)
  );
  knuckles.forEach((k, idx) =>
    list.push([plus(wrist, side, FINGERS[idx].across * 0.55), 0.23, k, 0.15])
  );

  let tip: V3 = wrist;
  FINGERS.forEach((f, idx) => {
    let joint = knuckles[idx];
    let along = turn(forward, back, -f.fan);
    const axis = unit(cross(back, along));
    [0.46, 0.31, 0.23].forEach((part, j) => {
      along = turn(along, axis, pose.curl[idx]);
      const next = plus(joint, along, f.length * part);
      list.push([
        joint,
        f.radius * (1 - j * 0.11),
        next,
        f.radius * (0.89 - j * 0.11),
      ]);
      joint = next;
    });
    if (idx === 0) tip = joint;
  });

  let thumbJoint = plus(plus(wrist, side, 0.34), forward, 0.18);
  let thumbAlong = unit(
    plus(plus(plus([0, 0, 0], forward, 0.9), side, 0.42), back, -0.3)
  );
  const thumbAxis = unit(cross(side, thumbAlong));
  [0.48, 0.36, 0.28].forEach((part, j) => {
    const next = plus(thumbJoint, thumbAlong, part);
    list.push([thumbJoint, 0.16 - j * 0.02, next, 0.14 - j * 0.02]);
    thumbJoint = next;
    thumbAlong = turn(thumbAlong, thumbAxis, -0.35);
  });

  const shift: V3 = [pose.tip[0] - tip[0], pose.tip[1] - tip[1], -tip[2]];
  return list.map(([a, ra, b, rb]) => [plus(a, shift), ra, plus(b, shift), rb]);
}

function buildLetterRgba(width: number, height: number): Uint8Array {
  const clean = SOURCE_CORPUS.replace(/[^!-~]/g, "");
  const total = width * height;
  const rgba = new Uint8Array(total * 4);
  for (let i = 0; i < total; i++) {
    const code = clean.charCodeAt(i % clean.length) - 32;
    const base = i * 4;
    rgba[base] = code;
    rgba[base + 1] = code;
    rgba[base + 2] = code;
    rgba[base + 3] = 255;
  }
  return rgba;
}

function isFooterRevealed(hostEl: HTMLElement): number {
  const footEl = hostEl.closest(".sticky-foot") as HTMLElement | null;
  if (!footEl) return 0;
  const footRect = footEl.getBoundingClientRect();
  if (footRect.bottom <= 0 || footRect.top >= window.innerHeight) return 0;
  const sheetEl = document.querySelector<HTMLElement>(".page-sheet");
  const pos = getComputedStyle(footEl).position;
  if (pos === "sticky" && sheetEl) {
    const sheetBottom = sheetEl.getBoundingClientRect().bottom;
    const exposed = window.innerHeight - sheetBottom;
    if (exposed <= 8) return 0;
    return Math.min(1, exposed / Math.max(220, footRect.height * 0.68));
  }
  const visible = window.innerHeight - hostEl.getBoundingClientRect().top;
  if (visible <= 12) return 0;
  return Math.min(1, visible / 260);
}

export function CodeHandsCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");

    let disposed = false;
    let cleanupFn: (() => void) | undefined;

    const boot = async () => {
      try {
        const {
          Renderer,
          Program,
          Mesh,
          Triangle,
          Texture,
          RenderTarget,
          Vec2,
          Vec3,
          Vec4,
        } = await import("ogl");
        await document.fonts?.ready;
        if (disposed || !host.isConnected) return;

        const touch = isTouch();
        const pixels = Math.min(window.devicePixelRatio || 1, touch ? 1.25 : 2);
        const renderer = createRenderer(Renderer, {
          dpr: pixels,
          alpha: true,
          premultipliedAlpha: true,
          antialias: false,
          powerPreference: "high-performance",
        });
        if (!renderer) return;
        const gl = renderer.gl;
        gl.clearColor(0, 0, 0, 0);
        gl.canvas.className = "code-hands__canvas";
        gl.canvas.setAttribute("aria-hidden", "true");
        host.innerHTML = "";
        host.appendChild(gl.canvas);

        const shapeTarget = new RenderTarget(gl, {
          width: 2,
          height: 2,
          depth: false,
          minFilter: gl.NEAREST,
          magFilter: gl.NEAREST,
        });

        const glyphCanvas = document.createElement("canvas");
        const glyphTex = new Texture(gl, {
          image: glyphCanvas,
          flipY: false,
          generateMipmaps: false,
          minFilter: gl.NEAREST,
          magFilter: gl.NEAREST,
          premultiplyAlpha: false,
        });

        const letterW = 256;
        const letterH = 128;
        const letterTex = new Texture(gl, {
          image: buildLetterRgba(letterW, letterH),
          width: letterW,
          height: letterH,
          format: gl.RGBA,
          internalFormat: gl.RGBA,
          type: gl.UNSIGNED_BYTE,
          wrapS: gl.REPEAT,
          wrapT: gl.REPEAT,
          flipY: false,
          generateMipmaps: false,
          minFilter: gl.NEAREST,
          magFilter: gl.NEAREST,
        });
        letterTex.needsUpdate = true;

        const capsuleA = Array.from(
          { length: CAPSULES * 2 },
          () => new Vec4(0, 0, 0, 0.1)
        );
        const capsuleB = Array.from(
          { length: CAPSULES * 2 },
          () => new Vec4(0, 0, 0, 0.1)
        );

        const geometry = new Triangle(gl);
        const shapeProgram = new Program(gl, {
          vertex: VERT,
          fragment: SHAPE_FRAG,
          depthTest: false,
          depthWrite: false,
          uniforms: {
            capsuleA: { value: capsuleA },
            capsuleB: { value: capsuleB },
            view: { value: new Vec2(1, 1) },
          },
        });

        const typeProgram = new Program(gl, {
          vertex: VERT,
          fragment: TYPE_FRAG,
          depthTest: false,
          depthWrite: false,
          transparent: false,
          uniforms: {
            shape: { value: shapeTarget.texture },
            glyphs: { value: glyphTex },
            letters: { value: letterTex },
            grid: { value: new Vec2(1, 1) },
            cell: { value: new Vec2(1, 1) },
            glyphGrid: { value: new Vec2(GLYPH_COLUMNS, GLYPH_ROWS) },
            letterGrid: { value: new Vec2(letterW, letterH) },
            roll: { value: 0 },
            pointer: { value: new Vec3(0, 0, 0) },
            colour: { value: new Vec3(0.227, 0.122, 1.0) },
            paper: { value: new Vec3(0.953, 0.941, 0.906) },
          },
        });

        const shapeMesh = new Mesh(gl, { geometry, program: shapeProgram });
        const typeMesh = new Mesh(gl, { geometry, program: typeProgram });

        let cell = { x: 0, y: 0 };

        const drawGlyphs = () => {
          if (!cell.x || !cell.y) return;
          glyphCanvas.width = cell.x * GLYPH_COLUMNS;
          glyphCanvas.height = cell.y * GLYPH_ROWS;
          const ctx = glyphCanvas.getContext("2d");
          if (!ctx) return;
          ctx.clearRect(0, 0, glyphCanvas.width, glyphCanvas.height);
          const monoFam = getComputedStyle(host).fontFamily;
          ctx.font = `700 ${Math.round(cell.y * 0.92)}px ${monoFam}, ui-monospace, monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#ffffff";
          for (let i = 0; i < 95; i++) {
            ctx.fillText(
              String.fromCharCode(32 + i),
              ((i % GLYPH_COLUMNS) + 0.5) * cell.x,
              (Math.floor(i / GLYPH_COLUMNS) + 0.5) * cell.y
            );
          }
          glyphTex.needsUpdate = true;
        };

        const resize = () => {
          const width = Math.round(host.clientWidth);
          const height = Math.round(host.clientHeight);
          if (!width || !height) return;
          const small = width < 760;
          const nextCell = {
            x: Math.round(5 * pixels),
            y: Math.round(8 * pixels),
          };
          const cellChanged = nextCell.x !== cell.x || nextCell.y !== cell.y;
          cell = nextCell;

          renderer.setSize(width, height);
          const canvasW = gl.canvas.width;
          const canvasH = gl.canvas.height;
          const columns = Math.max(2, Math.ceil(canvasW / cell.x));
          const rows = Math.max(2, Math.ceil(canvasH / cell.y));
          shapeTarget.setSize(columns, rows);

          typeProgram.uniforms.grid.value.set(columns, rows);
          typeProgram.uniforms.cell.value.set(cell.x, cell.y);

          const scale = Math.min(width / (small ? 3.3 : 6.1), height / 2.5);
          shapeProgram.uniforms.view.value.set(
            (columns * cell.x) / pixels / scale,
            (rows * cell.y) / pixels / scale
          );

          if (cellChanged) drawGlyphs();
        };

        resize();

        const state = {
          reach: 0,
          hasReached: false,
          x: 0, y: 0,
          near: 0,
          nearTarget: 0,
          simTime: 0,
          lastTick: 0,
        };

        const updatePose = (t: number, reachVal: number) => {
          const breath = (speed: number, phase: number) =>
            Math.sin(t * speed + phase);
          const away = (1 - reachVal) * 4.6;

          const left = handCapsules({
            drop: -0.3 + breath(0.7, 0) * 0.025,
            slope: 0.26,
            tilt: 0.55,
            curl: [
              0.24 + breath(0.9, 0) * 0.02,
              0.46 + breath(0.9, 1) * 0.02,
              0.58 + breath(0.9, 2) * 0.02,
              0.68,
            ],
            tip: [-0.12 - away, -0.58 + breath(0.7, 0) * 0.02],
          });

          const right = handCapsules({
            drop: -0.08 + breath(0.6, 2) * 0.02,
            slope: 0.04,
            tilt: 0.55,
            curl: [
              0.02 + breath(0.8, 3) * 0.015,
              0.62 + breath(0.8, 4) * 0.02,
              0.8 + breath(0.8, 5) * 0.02,
              0.9,
            ],
            tip: [-0.12 - away, -0.42 + breath(0.6, 2) * 0.02],
          });

          [left, right].forEach((hand, hIdx) => {
            const mirror = hIdx === 0 ? 1 : -1;
            hand.forEach(([a, ra, b, rb], idx) => {
              const at = hIdx * CAPSULES + idx;
              capsuleA[at].set(a[0] * mirror, a[1], a[2], ra);
              capsuleB[at].set(b[0] * mirror, b[1], b[2], rb);
            });
          });
        };

        const onPointerMove = (e: PointerEvent) => {
          if (!state.hasReached || media.matches) return;
          const rect = gl.canvas.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          if (
            e.clientX < rect.left - 40 ||
            e.clientX > rect.right + 40 ||
            e.clientY < rect.top - 40 ||
            e.clientY > rect.bottom + 40
          ) {
            state.nearTarget = 0;
            return;
          }
          state.nearTarget = 1;
          const pxRatio = gl.canvas.width / rect.width;
          const pyRatio = gl.canvas.height / rect.height;
          state.x = (e.clientX - rect.left) * pxRatio;
          state.y = (rect.bottom - e.clientY) * pyRatio;
          if (state.near < .01) typeProgram.uniforms.pointer.value.set(state.x, state.y, 0);
        };

        const onPointerLeave = () => {
          state.nearTarget = 0;
        };

        let dirty = true;
        const ro = new ResizeObserver(() => {
          resize();
          dirty = true;
        });
        ro.observe(host);

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("pointerdown", onPointerMove, { passive: true });
        window.addEventListener("pointercancel", onPointerLeave);
        window.addEventListener("pointerup", onPointerLeave);
        document.addEventListener("mouseleave", onPointerLeave);

        const tick = (time: number) => {
          if (document.hidden || (media.matches && !dirty)) return;
          const exposure = isFooterRevealed(host);
          if (exposure <= 0) {
            if (state.hasReached) {
              gsap.killTweensOf(state);
              state.hasReached = false;
              state.reach = 0;
            }
            state.lastTick = time;
            return;
          }

          if (media.matches) {
            gsap.killTweensOf(state);
            state.reach = 1;
            state.hasReached = true;
            dirty = false;
          } else if (!state.hasReached && exposure > 0.16) {
            state.hasReached = true;
            gsap.to(state, {
              reach: 1,
              duration: 2.2,
              ease: "expo.out",
              overwrite: true,
            });
          }

          const dt =
            state.lastTick > 0
              ? Math.min(0.05, Math.max(0.001, time - state.lastTick))
              : 0.016;
          state.lastTick = time;
          state.simTime += dt;

          state.near +=
            (state.nearTarget - state.near) *
            (1 - Math.pow(0.001, dt / 0.5));
          const cursor = typeProgram.uniforms.pointer.value;
          const follow = 1 - Math.exp(-22 * dt);
          cursor.x += (state.x - cursor.x) * follow;
          cursor.y += (state.y - cursor.y) * follow;
          cursor.z = state.near;
          typeProgram.uniforms.roll.value = Math.floor(state.simTime * 2);

          updatePose(state.simTime, state.reach);

          renderer.render({
            scene: shapeMesh,
            target: shapeTarget,
            clear: true,
          });
          renderer.render({
            scene: typeMesh,
            clear: true,
          });
        };

        // The sticky footer sits behind the page. Its moving edge tells us when to draw.
        const edge = document.querySelector("[data-sheet-edge]");
        const visibility = edge && new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) {
            dirty = true;
            gsap.ticker.add(tick);
          } else {
            gsap.ticker.remove(tick);
            gsap.killTweensOf(state);
            state.hasReached = false;
            state.reach = state.near = state.nearTarget = 0;
          }
        }, { rootMargin: "150% 0px 0px" });
        if (visibility) visibility.observe(edge);
        else gsap.ticker.add(tick);
        host.classList.add("is-ready");

        cleanupFn = () => {
          visibility?.disconnect();
          gsap.ticker.remove(tick);
          gsap.killTweensOf(state);
          ro.disconnect();
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerdown", onPointerMove);
          window.removeEventListener("pointercancel", onPointerLeave);
          window.removeEventListener("pointerup", onPointerLeave);
          document.removeEventListener("mouseleave", onPointerLeave);
          host.classList.remove("is-ready");
          gl.canvas.remove();
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        };
      } catch {
        // Fallback outline SVG remains visible when WebGL is unavailable
      }
    };

    const cancel = nearFooter(boot, 720);
    return () => {
      disposed = true;
      cancel();
      cleanupFn?.();
    };
  }, []);

  return (
    <div className="sticky-foot__hands" aria-hidden="true">
      <svg
        className="sticky-foot__hands-fallback"
        viewBox="0 0 1500 500"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id="hand-code" width="640" height="80" patternUnits="userSpaceOnUse">
            {Array.from({ length: 10 }, (_, i) => (
              <text key={i} x="0" y={i * 8 + 7} fontSize="7" fontWeight="700"
                fill={i % 4 === 0 ? "#978cff" : "#634fff"}>
                {SOURCE_CORPUS.slice(i * 71, i * 71 + 170)}
              </text>
            ))}
          </pattern>
        </defs>
        <path
          fill="url(#hand-code)"
          d="M-800 350 L328 49 Q449 13 511 68 L662 165 Q693 182 708 234
             L741 325 Q750 365 717 352 L656 251 L598 211 L637 310 Q652 360 624 340
             L564 247 L579 346 Q569 381 551 351 L506 240 Q459 177 376 203 L-800 878 Z
             M2300 128 L1090 166 Q995 148 935 211 L839 291 L773 326 Q747 352 787 356
             L876 323 L847 377 L855 429 Q873 464 890 432 L905 376 L934 342 L927 402
             Q946 438 965 403 L993 348 Q1013 397 1032 348 L1085 283 L2300 399 Z"
        />
      </svg>
      <div ref={hostRef} className="code-hands__host" />
    </div>
  );
}
