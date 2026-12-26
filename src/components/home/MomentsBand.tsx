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

// Reading positions in viewport percentages, with the next image on the opposite side.
const positions = [
  [-19, -7], [21, 9], [-4, 10], [-19, 5],
  [18, -9], [-17, -9], [18, 7], [-14, -8],
];
const clamp = gsap.utils.clamp(0, 1);

export function MomentsBand({ lang }: { lang: Lang }) {
  const track = useRef<HTMLElement>(null);
  const photos = getHomePhotos(lang);

  usePage(useCallback(() => {
    const section = track.current!;
    const title = section.querySelector("h2")!;
    const frames = Array.from(section.querySelectorAll<HTMLElement>("[data-moment]"));
    const media = gsap.matchMedia();
    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      narrow: "(max-width: 760px)",
    }, ({ conditions }) => {
      if (!conditions?.motion) return;
      const narrow = conditions.narrow;
      const far = narrow ? 2.8 : 4.3;
      const render = ({ progress }: ScrollTrigger) => {
        const time = progress * (frames.length + 1.12);
        title.style.opacity = String(clamp((0.89 - time) / 0.6));
        frames.forEach((frame, index) => {
          const depth = index + 1.12 - time;
          const visible = depth < far && depth > -1;
          if (!visible) {
            frame.style.visibility = "hidden";
            return;
          }
          const [x, y] = positions[index];
          const approach = Math.max(0, depth - 0.1);
          const exit = Math.max(0, -depth - 0.16) / 0.84;
          const spread = 1 + approach * 0.85;
          const tx = x * (narrow ? 0.42 : 1) * spread + Math.sign(x) * exit * 38;
          const ty = y * spread + Math.sign(y) * exit * 28;
          const z = -approach * 1380 + exit * 740;
          frame.style.visibility = "visible";
          frame.style.transform = `translate(-50%,-50%) translate3d(${tx}vw,${ty}svh,${z}px)`;
          frame.style.opacity = String(clamp(1.28 - approach * 0.32) * clamp(far - depth) * clamp((1 - exit) * 2));
          frame.style.setProperty("--caption", String(clamp((0.55 - Math.abs(depth)) * 4)));
        });
      };
      section.dataset.depth = "true";
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        onUpdate: render,
        onRefresh: render,
      });
      render(trigger);
      return () => {
        trigger.kill();
        delete section.dataset.depth;
        title.style.removeProperty("opacity");
        frames.forEach((frame) => {
          for (const name of ["transform", "visibility", "opacity", "--caption"]) {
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
        <h2 id="moments-title">{lang === "id" ? "Di kampus" : "On campus"}</h2>
        {photos.map((photo, index) => (
          <figure key={photo.id} data-moment={photo.id}
            style={{ "--ratio": photo.ratio, zIndex: photos.length - index } as CSSProperties}>
            <picture>
              <source srcSet={photo.srcSet} sizes="(max-width: 760px) 72vw, 45vw" />
              <Image unoptimized src={photo.src} alt={photo.alt} width={photo.width} height={photo.height}
                loading="lazy" onError={(e) => { e.currentTarget.parentElement!.dataset.error = "true"; }} />
              <span>{lang === "id" ? "Foto tidak tersedia" : "Photo unavailable"}</span>
            </picture>
            <figcaption>
              <span>{photo.caption}</span>
              {photo.date && <time>{photo.date}</time>}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
