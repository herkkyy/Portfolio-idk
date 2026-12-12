"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isTouch, prefersReducedMotion } from "@/engine/env";
import type { DossierUiLabels } from "@/data/dossiers";
import type { Lang } from "@/data/types";

const GLYPH_STRIP = " .:-=+*%#@01<>/{}[];$&?!";
const GLYPH_COUNT = GLYPH_STRIP.length;
const TRAIL_NODES = 12;

const VERT = /* glsl */ `
attribute vec3 position;
attribute vec3 aColor;
attribute vec3 aMeta;
attribute vec2 aUv;

uniform float uTime;
uniform float uAssemble;
uniform float uScatter;
uniform vec2 uTurn;
uniform vec2 uScale;
uniform float uPointBase;
uniform vec4 uTrail[${TRAIL_NODES}];
uniform vec4 uWave;
uniform float uColorBase;

varying vec3 vColor;
varying float vGlyph;
varying float vTone;
varying float vColorMix;
varying float vAlpha;

void main() {
  float glyph = aMeta.x;
  float tone = aMeta.y;
  float seed = aMeta.z;

  float ang = seed * 6.28318 + uTime * 0.45;
  vec3 loose = vec3(
    cos(ang) * (0.45 + seed * 0.65),
    sin(ang * 1.3) * (0.45 + (1.0 - seed) * 0.55) + 0.18,
    (seed - 0.5) * 0.9
  );

  vec3 pos = mix(loose, position, uAssemble);

  float breath = sin(uTime * 1.15 + seed * 6.28318) * 0.007 * uAssemble;
  pos.y += breath;
  pos.x += cos(uTime * 0.9 + seed * 4.7) * 0.005 * uAssemble;

  if (uScatter > 0.001) {
    float lift = uScatter * (0.35 + seed * 0.75);
    pos.y += lift * 0.62;
    pos.x += sin(seed * 19.0 + uTime) * lift * 0.34;
    pos.z += (seed - 0.35) * lift * 0.55;
  }

  float cy = cos(uTurn.x);
  float sy = sin(uTurn.x);
  vec3 rotY = vec3(pos.x * cy + pos.z * sy, pos.y, -pos.x * sy + pos.z * cy);

  float cx = cos(uTurn.y);
  float sx = sin(uTurn.y);
  vec3 rotXY = vec3(rotY.x, rotY.y * cx - rotY.z * sx, rotY.y * sx + rotY.z * cx);

  float brush = 0.0;
  for (int i = 0; i < ${TRAIL_NODES}; i++) {
    vec4 tr = uTrail[i];
    if (tr.w > 0.002) {
      float d = distance(aUv, tr.xy);
      float noisyRadius = tr.z * (0.78 + 0.38 * sin(seed * 31.0 + float(i)));
      brush = max(brush, (1.0 - smoothstep(noisyRadius * 0.35, noisyRadius, d)) * tr.w);
    }
  }

  float waveDist = distance(aUv, uWave.xy);
  float waveFront = 1.0 - smoothstep(uWave.z - 0.14, uWave.z + 0.04, waveDist);
  float waveRing = exp(-pow((waveDist - uWave.z) * 14.0, 2.0)) * step(0.02, uWave.z) * step(uWave.z, 1.55);
  float waveColor = mix(uColorBase, uWave.w, waveFront);

  rotXY.z += (brush * 0.075 + waveRing * 0.09);

  float persp = 1.0 / max(0.85, 2.15 - rotXY.z * 0.58);
  vec2 clip = rotXY.xy * persp * 2.15 * uScale;

  gl_Position = vec4(clip, 0.0, 1.0);

  vColor = aColor;
  vGlyph = glyph;
  vTone = tone;
  vColorMix = clamp(max(waveColor, brush) + waveRing * 0.65, 0.0, 1.0);
  vAlpha = clamp((0.32 + tone * 0.68) * uAssemble * (1.0 - uScatter * 0.62), 0.0, 1.0);

  gl_PointSize = uPointBase * (0.76 + tone * 0.44 + vColorMix * 0.22) * (persp * 2.12);
}
`;

const FRAG = /* glsl */ `
precision highp float;

uniform sampler2D tGlyphs;
uniform float uGlyphCount;
uniform vec3 uMonoInk;
uniform vec3 uCobalt;

varying vec3 vColor;
varying float vGlyph;
varying float vTone;
varying float vColorMix;
varying float vAlpha;

void main() {
  vec2 cellUv = vec2(
    (floor(vGlyph) + clamp(gl_PointCoord.x, 0.04, 0.96)) / uGlyphCount,
    clamp(gl_PointCoord.y, 0.04, 0.96)
  );
  float glyphAlpha = texture2D(tGlyphs, cellUv).a;
  if (glyphAlpha < 0.08) discard;

  vec3 codeTint = mix(uCobalt, uMonoInk, smoothstep(0.18, 0.72, vTone));
  vec3 litColor = mix(codeTint, vColor, vColorMix);
  float alpha = glyphAlpha * vAlpha * mix(0.88, 1.0, vColorMix);

  gl_FragColor = vec4(litColor, alpha);
}
`;

function smoothstepJs(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function ParticlePortrait({
  lang,
  labels,
}: {
  lang: Lang;
  labels: DossierUiLabels;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const toggleWaveRef = useRef<((nx?: number, ny?: number) => void) | null>(
    null
  );
  const [colorActive, setColorActive] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const host = hostRef.current;
    if (!section || !stage || !host || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);

    let disposed = false;
    let cleanupFn: (() => void) | undefined;

    const boot = async () => {
      try {
        const { Renderer, Geometry, Program, Mesh, Texture, Vec2, Vec4 } =
          await import("ogl");
        await document.fonts?.ready;
        if (disposed || !stage.isConnected) return;

        const img = new window.Image();
        img.decoding = "async";
        img.src = "/media/about/rizky-herly.jpg";
        await new Promise<void>((resolve, reject) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          img.onload = () => resolve();
          img.onerror = () => reject(new Error("Portrait load error"));
        });
        if (disposed || !stage.isConnected) return;

        const touch = isTouch();
        const cols = touch ? 74 : 112;
        const rows = Math.round(cols * 1.26);

        const sampleCanvas = document.createElement("canvas");
        sampleCanvas.width = cols;
        sampleCanvas.height = rows;
        const sctx = sampleCanvas.getContext("2d", {
          willReadFrequently: true,
        });
        if (!sctx) return;

        const srcAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        const dstAspect = cols / rows;
        let sx = 0;
        let sy = 0;
        let sw = img.naturalWidth;
        let sh = img.naturalHeight;
        if (srcAspect > dstAspect) {
          sw = img.naturalHeight * dstAspect;
          sx = (img.naturalWidth - sw) * 0.5;
        } else {
          sh = img.naturalWidth / dstAspect;
          sy = (img.naturalHeight - sh) * 0.35;
        }
        sctx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
        const pixels = sctx.getImageData(0, 0, cols, rows).data;

        const lumaGrid = new Float32Array(cols * rows);
        for (let i = 0; i < cols * rows; i++) {
          const p = i * 4;
          lumaGrid[i] =
            (0.299 * pixels[p] +
              0.587 * pixels[p + 1] +
              0.114 * pixels[p + 2]) /
            255;
        }

        const posArr: number[] = [];
        const colArr: number[] = [];
        const metaArr: number[] = [];
        const uvArr: number[] = [];

        for (let y = 0; y < rows; y++) {
          const v = (y + 0.5) / rows;
          for (let x = 0; x < cols; x++) {
            const u = (x + 0.5) / cols;

            const dHead = Math.hypot((u - 0.555) / 0.295, (v - 0.365) / 0.315);
            const headMask = 1 - smoothstepJs(0.76, 1.05, dHead);

            const dBody = Math.hypot((u - 0.49) / 0.485, (v - 0.885) / 0.39);
            const bodyMask = 1 - smoothstepJs(0.78, 1.05, dBody);

            const subjectMask = Math.max(headMask, bodyMask);
            if (subjectMask < 0.11) continue;

            const idx = y * cols + x;
            const rawL = lumaGrid[idx];
            const rightL = lumaGrid[y * cols + Math.min(cols - 1, x + 1)];
            const downL = lumaGrid[Math.min(rows - 1, y + 1) * cols + x];
            const edge =
              (Math.abs(rawL - rightL) + Math.abs(rawL - downL)) * 2.1;

            let tone =
              (Math.pow(rawL, 0.76) * 0.88 + edge * 0.62) * subjectMask;
            if (headMask > 0.32) {
              tone = Math.max(tone, (0.16 + edge * 0.52) * headMask);
            }
            tone = Math.min(1, tone);

            if (tone < 0.075) continue;

            const p = idx * 4;
            const r = Math.min(1, Math.pow(pixels[p] / 255, 0.86) * 1.08);
            const g = Math.min(1, Math.pow(pixels[p + 1] / 255, 0.86) * 1.06);
            const b = Math.min(1, Math.pow(pixels[p + 2] / 255, 0.88) * 1.05);

            const px = (u - 0.5) * 1.54;
            const py = (0.5 - v) * 1.96;
            const pz = (tone - 0.36) * 0.28 + headMask * 0.085;

            const seed =
              ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 + 1) % 1;
            const glyphIdx = Math.min(
              GLYPH_COUNT - 1,
              Math.max(
                1,
                Math.floor(tone * (GLYPH_COUNT - 2)) + (seed > 0.65 ? 1 : 0)
              )
            );

            posArr.push(px, py, pz);
            colArr.push(r, g, b);
            metaArr.push(glyphIdx, tone, seed);
            uvArr.push(u, v);
          }
        }

        const maxDpr = touch ? 1.25 : 1.85;
        const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
        const renderer = new Renderer({
          dpr,
          alpha: true,
          premultipliedAlpha: false,
          antialias: true,
        });
        const gl = renderer.gl;
        gl.canvas.className = "particle-portrait__canvas";
        gl.canvas.setAttribute("aria-hidden", "true");
        host.innerHTML = "";
        host.appendChild(gl.canvas);

        const cellPx = 56;
        const glyphCanvas = document.createElement("canvas");
        glyphCanvas.width = cellPx * GLYPH_COUNT;
        glyphCanvas.height = cellPx;
        const gctx = glyphCanvas.getContext("2d")!;
        gctx.clearRect(0, 0, glyphCanvas.width, glyphCanvas.height);
        const monoFam =
          getComputedStyle(document.documentElement)
            .getPropertyValue("--font-mono")
            .trim() || "ui-monospace, Menlo, monospace";
        gctx.font = `700 ${Math.round(cellPx * 0.78)}px ${monoFam}, ui-monospace, monospace`;
        gctx.textAlign = "center";
        gctx.textBaseline = "middle";
        gctx.fillStyle = "#ffffff";
        for (let i = 0; i < GLYPH_COUNT; i++) {
          gctx.fillText(
            GLYPH_STRIP[i],
            (i + 0.5) * cellPx,
            cellPx * 0.52
          );
        }

        const glyphTex = new Texture(gl, {
          image: glyphCanvas,
          flipY: false,
          generateMipmaps: false,
          minFilter: gl.LINEAR,
          magFilter: gl.LINEAR,
          premultiplyAlpha: false,
        });

        const getThemeColors = () => {
          const isLight = document.documentElement.dataset.theme === "light";
          return {
            mono: isLight ? [0.09, 0.09, 0.11] : [0.953, 0.941, 0.906],
            cobalt: isLight ? [0.145, 0.255, 1.0] : [0.35, 0.46, 1.0],
          };
        };

        const trails = Array.from(
          { length: TRAIL_NODES },
          () => new Vec4(-2, -2, 0.16, 0)
        );
        const wave = new Vec4(0.5, 0.42, 0, 0);
        const themeCols = getThemeColors();

        const geometry = new Geometry(gl, {
          position: { size: 3, data: new Float32Array(posArr) },
          aColor: { size: 3, data: new Float32Array(colArr) },
          aMeta: { size: 3, data: new Float32Array(metaArr) },
          aUv: { size: 2, data: new Float32Array(uvArr) },
        });

        const program = new Program(gl, {
          vertex: VERT,
          fragment: FRAG,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          uniforms: {
            tGlyphs: { value: glyphTex },
            uGlyphCount: { value: GLYPH_COUNT },
            uTime: { value: 0 },
            uAssemble: { value: 0 },
            uScatter: { value: 0 },
            uTurn: { value: new Vec2(0, 0) },
            uScale: { value: new Vec2(1, 1) },
            uPointBase: { value: 8 },
            uTrail: { value: trails },
            uWave: { value: wave },
            uColorBase: { value: 0 },
            uMonoInk: { value: themeCols.mono },
            uCobalt: { value: themeCols.cobalt },
          },
        });

        const pointsMesh = new Mesh(gl, {
          geometry,
          program,
          mode: gl.POINTS,
          frustumCulled: false,
        });

        const resize = () => {
          const w = Math.max(240, Math.round(stage.clientWidth));
          const h = Math.max(300, Math.round(stage.clientHeight));
          renderer.setSize(w, h);
          const stageAspect = w / h;
          const portraitAspect = 1.54 / 1.96;
          if (stageAspect > portraitAspect) {
            program.uniforms.uScale.value.set(
              portraitAspect / stageAspect,
              0.92
            );
          } else {
            program.uniforms.uScale.value.set(
              0.94,
              (stageAspect / portraitAspect) * 0.92
            );
          }
          const cellSizePx = (Math.min(w, h * portraitAspect) / cols) * dpr;
          program.uniforms.uPointBase.value = Math.max(
            4.5,
            cellSizePx * (touch ? 1.34 : 1.28)
          );
        };

        resize();

        const sim = {
          assemble: 0,
          scatter: 0,
          targetTurnX: 0,
          targetTurnY: 0,
          turnX: 0,
          turnY: 0,
          waveProgress: 0,
          colorLocked: false,
          inView: true,
        };

        gsap.to(sim, {
          assemble: 1,
          duration: 1.65,
          ease: "expo.out",
          onUpdate: () => {
            program.uniforms.uAssemble.value = sim.assemble;
          },
        });

        const st = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom 20%",
          scrub: 0.5,
          onUpdate: (self) => {
            sim.scatter = Math.max(0, (self.progress - 0.18) / 0.82) * 0.58;
            program.uniforms.uScatter.value = sim.scatter;
          },
        });

        let trailHead = 0;
        const onPointerMove = (e: PointerEvent) => {
          const rect = stage.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          const nx = (e.clientX - rect.left) / rect.width;
          const ny = (e.clientY - rect.top) / rect.height;
          if (nx < -0.15 || nx > 1.15 || ny < -0.15 || ny > 1.15) {
            sim.targetTurnX = 0;
            sim.targetTurnY = 0;
            return;
          }
          sim.targetTurnX = (nx - 0.5) * 0.34;
          sim.targetTurnY = (ny - 0.5) * -0.22;

          if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) {
            trails[trailHead].set(nx, ny, 0.21, 1.0);
            trailHead = (trailHead + 1) % TRAIL_NODES;
          }
        };

        const fireColorWave = (nx = 0.54, ny = 0.42) => {
          const nextLocked = !sim.colorLocked;
          sim.colorLocked = nextLocked;
          setColorActive(nextLocked);

          gsap.killTweensOf(sim, "waveProgress");
          program.uniforms.uColorBase.value = nextLocked ? 0 : 1;
          wave.set(nx, ny, 0.01, nextLocked ? 1 : 0);
          sim.waveProgress = 0.01;

          gsap.to(sim, {
            waveProgress: 1.55,
            duration: 1.15,
            ease: "power2.out",
            onUpdate: () => {
              wave.z = sim.waveProgress;
            },
            onComplete: () => {
              program.uniforms.uColorBase.value = nextLocked ? 1 : 0;
              wave.z = 0;
            },
          });
        };

        toggleWaveRef.current = fireColorWave;

        let downPos = { x: 0, y: 0, t: 0 };
        const onStageDown = (e: PointerEvent) => {
          downPos = { x: e.clientX, y: e.clientY, t: performance.now() };
        };
        const onStageUp = (e: PointerEvent) => {
          const moved = Math.hypot(
            e.clientX - downPos.x,
            e.clientY - downPos.y
          );
          if (moved > 14 || performance.now() - downPos.t > 450) return;
          const rect = stage.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
          fireColorWave(nx, ny);
        };

        const io = new IntersectionObserver(
          ([entry]) => {
            sim.inView = entry.isIntersecting;
          },
          { rootMargin: "120px" }
        );
        io.observe(section);

        const ro = new ResizeObserver(resize);
        ro.observe(stage);

        const mo = new MutationObserver(() => {
          const colsNext = getThemeColors();
          program.uniforms.uMonoInk.value = colsNext.mono;
          program.uniforms.uCobalt.value = colsNext.cobalt;
        });
        mo.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme"],
        });

        if (!touch) {
          window.addEventListener("pointermove", onPointerMove, {
            passive: true,
          });
        }
        stage.addEventListener("pointerdown", onStageDown, { passive: true });
        stage.addEventListener("pointerup", onStageUp, { passive: true });

        const tick = (time: number) => {
          if (!sim.inView || document.hidden) return;
          program.uniforms.uTime.value = time;

          const idleX = Math.sin(time * 0.55) * 0.065;
          const idleY = Math.cos(time * 0.42) * 0.04;
          const goalX = sim.targetTurnX || idleX;
          const goalY = sim.targetTurnY || idleY;

          sim.turnX += (goalX - sim.turnX) * 0.08;
          sim.turnY += (goalY - sim.turnY) * 0.08;
          program.uniforms.uTurn.value.set(sim.turnX, sim.turnY);

          for (let i = 0; i < TRAIL_NODES; i++) {
            trails[i].w *= 0.955;
          }

          renderer.render({ scene: pointsMesh });
        };

        gsap.ticker.add(tick);
        stage.classList.add("is-gl-ready");

        cleanupFn = () => {
          gsap.ticker.remove(tick);
          gsap.killTweensOf(sim);
          st.kill();
          io.disconnect();
          ro.disconnect();
          mo.disconnect();
          if (!touch) {
            window.removeEventListener("pointermove", onPointerMove);
          }
          stage.removeEventListener("pointerdown", onStageDown);
          stage.removeEventListener("pointerup", onStageUp);
          toggleWaveRef.current = null;
          stage.classList.remove("is-gl-ready");
          host.innerHTML = "";
        };
      } catch {
        // Static portrait fallback remains visible
      }
    };

    if (document.documentElement.classList.contains("is-veil-done")) {
      boot();
    } else {
      const onDone = () => boot();
      window.addEventListener("rh:veil-done", onDone, { once: true });
      return () => {
        disposed = true;
        window.removeEventListener("rh:veil-done", onDone);
        cleanupFn?.();
      };
    }

    return () => {
      disposed = true;
      cleanupFn?.();
    };
  }, []);

  return (
    <section ref={sectionRef} className="portrait-band">
      <div className="portrait-band__grid">
        <div className="portrait-band__copy">
          <span className="portrait-band__eyebrow">
            {labels.portraitEyebrow}
          </span>
          <h2 className="portrait-band__name">{labels.portraitTitle}</h2>
          <p className="portrait-band__hint portrait-band__hint--desktop">
            {labels.portraitHintDesktop}
          </p>
          <p className="portrait-band__hint portrait-band__hint--mobile">
            {labels.portraitHintMobile}
          </p>

          <div className="portrait-band__actions">
            <button
              type="button"
              className="btn-fill btn-fill--ghost"
              data-fill
              onClick={() => toggleWaveRef.current?.(0.54, 0.42)}
              aria-pressed={colorActive}
            >
              <span className="btn-fill__bg" aria-hidden="true" />
              <span>
                {colorActive ? labels.portraitResetBtn : labels.portraitWaveBtn}
              </span>
            </button>
          </div>
        </div>

        <div
          ref={stageRef}
          className="particle-portrait"
          data-portrait-stage
          data-cursor={lang === "id" ? "WARNA" : "COLOR"}
        >
          <Image
            src="/media/about/rizky-herly.jpg"
            alt="Rizky Ananda Herly"
            width={900}
            height={1150}
            sizes="(max-width: 900px) 88vw, 440px"
            className="particle-portrait__fallback"
            priority
          />
          <div ref={hostRef} className="particle-portrait__host" />
        </div>
      </div>
    </section>
  );
}
