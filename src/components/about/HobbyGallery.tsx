"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { getHobbyPhotos } from "@/data/hobby";
import { SITE_META } from "@/data/site";
import type { Lang } from "@/data/types";
import { SocialObjects } from "./SocialObjects";
import styles from "./HobbyGallery.module.css";

type Photo = ReturnType<typeof getHobbyPhotos>[number];
const profiles = [["Instagram", SITE_META.instagram], ["LinkedIn", SITE_META.linkedin], ["GitHub", SITE_META.github]];

// Card centres in percent of one print's width. Mirror the right-hand poses for the left.
const resting = [-151, -107, -55, 0, 55, 107, 151];
const focused = [
  [-151, -111, -61, 0, 61, 111, 151],
  [-151, -126, -92, -56, 55, 128, 151],
  [-151, -123, -85, -48, 20, 114, 151],
  [-151, -120, -80, -40, 28, 87, 148],
];

function followPointer(fan: HTMLElement) {
  const cards = Array.from(fan.querySelectorAll<HTMLElement>("[data-social-photo]"));
  const center = Math.floor(cards.length / 2);
  const mouse = matchMedia("(any-hover: hover) and (prefers-reduced-motion: no-preference)");
  let current: HTMLElement | null = null;

  function focus(card: HTMLElement | null) {
    if (current === card) return;
    current = card;
    const index = card ? cards.indexOf(card) : center;
    const side = index < center ? -1 : 1;
    const positions = card ? focused[Math.abs(index - center)] : resting;
    cards.forEach((print, i) => {
      const x = side * positions[center + side * (i - center)];
      print.style.setProperty("--x", String(x));
      print.style.setProperty("--lean", String(card && i === center ? -side * Math.abs(index - center) * .55 : 0));
      print.toggleAttribute("data-raised", print === card);
    });
  }

  let x = -1;
  let y = -1;
  const track = (event: PointerEvent) => {
    if (!mouse.matches || event.pointerType === "touch" || !fan.hasAttribute("data-open")) return;
    // A moving edge can fire pointerover again under a stationary mouse.
    if (event.pageX === x && event.pageY === y) return;
    x = event.pageX;
    y = event.pageY;
    const target = event.target as HTMLElement;
    focus(target.closest<HTMLElement>("[data-social-photo]"));
  };
  const clear = () => {
    x = y = -1;
    focus(null);
  };
  fan.addEventListener("pointerover", track);
  fan.addEventListener("pointermove", track);
  fan.addEventListener("pointerleave", clear);
  fan.addEventListener("pointercancel", clear);
  mouse.addEventListener("change", clear);
  return () => {
    fan.removeEventListener("pointerover", track);
    fan.removeEventListener("pointermove", track);
    fan.removeEventListener("pointerleave", clear);
    fan.removeEventListener("pointercancel", clear);
    mouse.removeEventListener("change", clear);
  };
}

function Print({ photo }: { photo: Photo }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span data-error>{photo.alt}</span>;
  return <Image src={photo.thumb} alt={photo.alt} width={photo.width}
    height={photo.height} unoptimized loading="lazy" onError={() => setFailed(true)}
    data-photo-id={photo.id} draggable={false} style={{ objectPosition: photo.focus }} />;
}

export function HobbyStack({ lang }: { lang: Lang }) {
  const photos = getHobbyPhotos(lang);
  const center = Math.floor(photos.length / 2);
  const section = useRef<HTMLElement>(null);
  const fan = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = section.current;
    const spread = fan.current;
    if (!root || !spread) return;
    const stopTracking = followPointer(spread);
    const heading = root.querySelector("h2")!;
    const footer = root.querySelector("footer")!;
    const visibility = new IntersectionObserver(([entry]) => {
      root.toggleAttribute("data-visible", entry.isIntersecting);
      if (!entry.isIntersecting && entry.boundingClientRect.top >= innerHeight) {
        root.removeAttribute("data-entered");
        spread.removeAttribute("data-open");
        footer.removeAttribute("data-visible");
      }
    });
    visibility.observe(root);

    // Trigger at viewport heights, independent of the image aspect ratio.
    const observe = (target: Element, line: number, reveal: () => void) => {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) reveal();
      }, { rootMargin: `0px 0px -${Math.round(innerHeight * (1 - line))}px` });
      observer.observe(target);
      return observer;
    };
    let triggers: IntersectionObserver[] = [];
    const enter = () => root.setAttribute("data-entered", "");
    const measure = () => {
      triggers.forEach(observer => observer.disconnect());
      triggers = [
        observe(heading, .66, enter),
        observe(spread, .5, () => {
          enter();
          spread.setAttribute("data-open", "");
        }),
        observe(footer, .91, () => footer.setAttribute("data-visible", "")),
      ];
    };
    measure();
    window.addEventListener("resize", measure);
    return () => {
      stopTracking();
      visibility.disconnect();
      triggers.forEach(observer => observer.disconnect());
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <section id="socials" ref={section} className={styles.socials}
      aria-label={lang === "id" ? "Media sosial" : "What’s up on socials"}>
      <SocialObjects />
      <h2><span><b>What’s up</b></span> <span><i>On socials</i></span></h2>
      <div ref={fan} className={styles.fan}>
        {photos.map((photo, index) => {
          const delta = index - center;
          const distance = Math.abs(delta);
          return (
            <div key={photo.id} className={styles.photo} data-social-photo={index}
              style={{
                "--x": resting[index],
                "--y": [0, 4.5, 11, 18][distance],
                "--turn": delta * 6.85,
                "--scale": 1 - .073 * distance,
                "--lift": [5.5, 8, 7.5, 6][distance],
                "--zoom": [1.055, 1.01, .965, .93][distance],
                "--layer": photos.length - distance,
                "--stack": distance,
              } as CSSProperties}>
              <Print photo={photo} />
            </div>
          );
        })}
      </div>
      <footer>
        <p>{lang === "id" ? "Ikuti Herky di media sosial" : "Follow Herky on social media"}</p>
        <nav aria-label={lang === "id" ? "Profil Herky" : "Herky’s profiles"}>
          {profiles.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer"><span>{name}</span></a>)}
        </nav>
      </footer>
    </section>
  );
}
