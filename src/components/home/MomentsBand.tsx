"use client";

import { useCallback, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { usePage } from "@/engine/next";
import { getHomePhotos } from "@/data/documentation";
import type { Lang } from "@/data/types";
import styles from "./MomentsBand.module.css";

gsap.registerPlugin(ScrollTrigger);

const clamp = gsap.utils.clamp(0, 1);
function smooth(value: number) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

function printPhoto(image: HTMLImageElement, sheet: HTMLCanvasElement) {
  const ctx = sheet.getContext("2d");
  if (!ctx || !image.naturalWidth) return;

  // One luminance sample per dot. The full-size original stays underneath.
  const ratio = image.naturalWidth / image.naturalHeight;
  const density = gsap.utils.clamp(40, 96, Math.min(innerWidth, innerHeight) / 8);
  const columns = Math.round(density * Math.min(ratio, 1));
  const rows = Math.round(columns / ratio);
  sheet.width = columns;
  sheet.height = rows;
  ctx.drawImage(image, 0, 0, columns, rows);
  const pixels = ctx.getImageData(0, 0, columns, rows).data;
  const step = 4;
  sheet.width = columns * step;
  sheet.height = rows * step;
  ctx.fillStyle = "#f3efe4";
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.fillStyle = "#201e1c";
  for (let y = 0; y < rows; y++) {
    ctx.beginPath();
    for (let x = 0; x < columns; x++) {
      const i = 4 * (y * columns + x);
      const light = (0.21 * pixels[i] + 0.72 * pixels[i + 1] + 0.07 * pixels[i + 2]) / 255;
      const radius = step * 0.6 * Math.sqrt(clamp(1 - light));
      const cx = (x + (y % 2 ? 0.75 : 0.25)) * step;
      const cy = (y + 0.5) * step;
      ctx.moveTo(cx + radius, cy);
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}

function preparePrints(frames: HTMLElement[]) {
  const controller = new AbortController();
  const { signal } = controller;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const frame = entry.target;
      observer.unobserve(frame);
      const image = frame.querySelector("img")!;
      const sheet = frame.querySelector("canvas")!;
      const prepare = () => {
        const paint = () => { if (!signal.aborted) printPhoto(image, sheet); };
        if (typeof window.requestIdleCallback === "function") {
          window.requestIdleCallback(paint, { timeout: 350 });
        } else {
          window.setTimeout(paint, 0);
        }
      };
      if (image.complete) prepare();
      else image.addEventListener("load", prepare, { once: true, signal });
    }
  }, { rootMargin: "100% 0px" });
  frames.forEach((frame) => observer.observe(frame));
  return () => {
    controller.abort();
    observer.disconnect();
    frames.forEach((frame) => {
      const sheet = frame.querySelector("canvas")!;
      sheet.width = sheet.height = 1;
    });
  };
}

export function MomentsBand({ lang }: { lang: Lang }) {
  const track = useRef<HTMLElement>(null);
  const photos = getHomePhotos(lang);

  usePage(useCallback(() => {
    const section = track.current!;
    const title = section.querySelector("h2")!;
    const lens = section.querySelector<HTMLElement>("[data-lens]")!;
    const rig = section.querySelector<HTMLElement>("[data-camera]")!;
    const frames = Array.from(section.querySelectorAll<HTMLElement>("[data-moment]"));
    const media = gsap.matchMedia();
    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      narrow: "(max-width: 760px) and (orientation: portrait)",
      pointer: "(hover: hover) and (pointer: fine)",
    }, ({ conditions }) => {
      if (!conditions?.motion) return;
      const narrow = conditions.narrow;
      const releasePrints = preparePrints(frames);
      const far = 2.95;
      const ease = { duration: 0.48, ease: "power3.out" };
      const pan = gsap.quickTo(rig, "rotationY", ease);
      const tilt = gsap.quickTo(rig, "rotationX", ease);
      const lean = gsap.quickTo(rig, "rotation", { ...ease, duration: 0.26 });
      const settle = gsap.delayedCall(0.09, () => lean(0)).pause();
      const look = (event: PointerEvent) => {
        if (!conditions.pointer || event.pointerType !== "mouse") return;
        pan((event.clientX / innerWidth - 0.5) * 5);
        tilt((0.5 - event.clientY / innerHeight) * 3.5);
      };
      const reset = () => { pan(0); tilt(0); };
      lens.addEventListener("pointermove", look);
      lens.addEventListener("pointerleave", reset);
      let focal = 0;
      const render = ({ progress }: ScrollTrigger) => {
        const time = progress * (frames.length + 1.12);
        const intro = 1 - smooth((time - 0.08) / 0.75);
        title.style.opacity = String(smooth((intro - 0.52) / 0.48));
        title.style.transform = `translate(-50%,calc(-50% - ${(1 - intro) * 13}svh))`;
        lens.style.transform = `translateY(${intro * (narrow ? 26 : 16)}svh)`;
        frames.forEach((frame, index) => {
          const depth = Math.max(index === frames.length - 1 ? 0 : -1, index + 1.12 - time);
          if (depth >= far || depth <= -1) {
            frame.style.visibility = "hidden";
            return;
          }
          const side = index % 2 ? 1 : -1;
          const approach = Math.max(0, depth - 0.1);
          const exit = smooth((-depth - 0.14) / 0.86);
          const next = smooth(approach / 0.9);
          const distant = smooth(approach - 0.9);
          const z = focal * (exit * 0.58 - approach * (narrow ? 1.52 : 1.15));
          // Leave the reading plane clear while the next print enters the opposite lane.
          const x = narrow
            ? side * (4.5 + 43 * next + exit * 18)
            : side * (20 + 24 * next - (79 - 84 * intro) * distant + exit * 27);
          const y = narrow
            ? 6 - 66 * next - 26 * distant + exit * 34
            : -4 + 17 * next - 67 * distant + exit * 14;
          const yaw = -side * (4 + next * 17 + exit * 20);
          const pitch = (narrow ? -8 : 5) * next - exit * 8;
          frame.style.visibility = "visible";
          frame.style.transform = `translate(-50%,-50%) translate3d(${x}vw,${y}svh,${z}px) rotateY(${yaw}deg) rotateX(${pitch}deg)`;
          frame.style.opacity = String((1 - 0.18 * approach) * smooth(far - depth) * smooth((1 - exit) * 2));
          frame.style.setProperty("--print", String(smooth((depth - 0.18) / 0.78)));
          frame.style.setProperty("--caption", String(smooth((0.35 - Math.abs(depth)) / 0.19)));
        });
      };
      section.dataset.depth = "true";
      gsap.from(title.querySelectorAll("span"), {
        yPercent: 110,
        rotationX: -64,
        transformOrigin: "50% 100%",
        stagger: 0.13,
        ease: "power2.out",
        scrollTrigger: { trigger: section, start: "top 80%", end: "top 24%", scrub: true },
      });
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => "+=" + (section.offsetHeight - lens.offsetHeight),
        onUpdate: (self) => {
          render(self);
          lean(gsap.utils.clamp(-1.35, 1.35, self.getVelocity() / 1800));
          settle.restart(true);
        },
        onRefresh: (self) => {
          focal = Math.max(560, lens.clientWidth * 0.82);
          lens.style.perspective = `${focal}px`;
          render(self);
        },
        onLeave: reset,
        onLeaveBack: reset,
      });
      render(trigger);
      return () => {
        trigger.kill();
        settle.kill();
        releasePrints();
        lens.removeEventListener("pointermove", look);
        lens.removeEventListener("pointerleave", reset);
        lens.style.removeProperty("perspective");
        lens.style.removeProperty("transform");
        delete section.dataset.depth;
        title.style.removeProperty("opacity");
        title.style.removeProperty("transform");
        frames.forEach((frame) => {
          for (const name of ["transform", "visibility", "opacity", "--caption", "--print"]) {
            frame.style.removeProperty(name);
          }
        });
      };
    });
    return () => media.revert();
  }, []));

  return (
    <section id="moments" ref={track} className={styles.track} aria-labelledby="moments-title">
      <div className={styles.stage}>
        <h2 id="moments-title">
          <span>{lang === "id" ? "Di" : "On"}</span>{" "}
          <span>{lang === "id" ? "kampus" : "campus"}</span>
        </h2>
        <div className={styles.lens} data-lens>
          <div className={styles.camera} data-camera>
            {photos.map((photo) => (
              <figure key={photo.id} data-moment={photo.id}
                style={{ "--ratio": photo.ratio } as CSSProperties}>
                <picture>
                  <source srcSet={photo.srcSet} sizes="(max-width: 760px) and (orientation: portrait) 76vw, 45vw" />
                  <Image unoptimized src={photo.src} alt={photo.alt} width={photo.width} height={photo.height}
                    loading="lazy" onError={(e) => { e.currentTarget.parentElement!.dataset.error = "true"; }} />
                  <span>{lang === "id" ? "Foto tidak tersedia" : "Photo unavailable"}</span>
                </picture>
                <canvas aria-hidden="true" width={1} height={1} />
                <figcaption>
                  <span>{photo.caption}</span>
                  {photo.date && <time>{photo.date}</time>}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
