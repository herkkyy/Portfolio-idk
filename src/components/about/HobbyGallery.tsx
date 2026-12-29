"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { useUi } from "@/context/UiContext";
import { getHobbyPhotos } from "@/data/hobby";
import { SITE_META, prefixPath } from "@/data/site";
import type { Lang } from "@/data/types";
import { prefersReducedMotion, startScroll, stopScroll } from "@/engine";
import { useCloseHobby } from "@/engine/hobby";
import { SocialObjects } from "./SocialObjects";
import styles from "./HobbyGallery.module.css";

type Photo = ReturnType<typeof getHobbyPhotos>[number];
const profiles = [["Instagram", SITE_META.instagram], ["LinkedIn", SITE_META.linkedin], ["GitHub", SITE_META.github]];
const wrap = (n: number, count: number) => (n + count) % count;

function Print({ photo, full = false }: { photo: Photo; full?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span data-error>{photo.alt}</span>;
  return <Image src={full ? photo.full : photo.thumb} alt={photo.alt} width={photo.width}
    height={photo.height} unoptimized loading={full ? "eager" : "lazy"} onError={() => setFailed(true)}
    data-photo-id={photo.id} draggable={false} style={{ objectPosition: full ? "center" : photo.focus }} />;
}

function useSwipe(step: (delta: number) => void) {
  const start = useRef<React.Touch | null>(null);
  const swiped = useRef(false);
  return {
    onTouchStart(event: TouchEvent) {
      start.current = event.touches.length === 1 ? event.touches[0] : null;
      swiped.current = false;
    },
    onTouchEnd(event: TouchEvent) {
      if (!start.current) return;
      const dx = event.changedTouches[0].clientX - start.current.clientX;
      const dy = event.changedTouches[0].clientY - start.current.clientY;
      if (Math.abs(dx) > Math.max(35, Math.abs(dy) * 1.4)) {
        swiped.current = true;
        step(dx > 0 ? -1 : 1);
      }
      start.current = null;
    },
    onClickCapture(event: React.MouseEvent) {
      if (event.detail && swiped.current) {
        event.preventDefault();
        event.stopPropagation();
        swiped.current = false;
      }
    },
  };
}

function Socials({ lang, openPhoto, covered = false }: {
  lang: Lang;
  openPhoto?: (index: number) => void;
  covered?: boolean;
}) {
  const photos = getHobbyPhotos(lang);
  const center = Math.floor(photos.length / 2);
  const [selected, setSelected] = useState(center);
  const [active, setActive] = useState<number | null>(null);
  const section = useRef<HTMLElement>(null);
  const fan = useRef<HTMLDivElement>(null);
  const swipe = useSwipe((offset) => setSelected((index) => wrap(index + offset, photos.length)));
  const standalone = !!openPhoto;

  useEffect(() => {
    const root = section.current;
    const spread = fan.current;
    if (!root || !spread || covered) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const target = entry.target as HTMLElement;
        if (!entry.isIntersecting && target !== root) continue;
        target.toggleAttribute("data-visible", entry.isIntersecting);
        if (target !== root) observer.unobserve(target);
      }
    }, { threshold: 0.12 });
    observer.observe(root);
    observer.observe(root.querySelector("h2")!);
    observer.observe(root.querySelector("footer")!);
    const unfold = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      spread.setAttribute("data-open", "");
      unfold.disconnect();
    }, { threshold: Math.min(.52, innerHeight * .58 / spread.offsetHeight) });
    unfold.observe(spread);
    return () => { observer.disconnect(); unfold.disconnect(); };
  }, [covered]);

  return (
    <section id={standalone ? undefined : "socials"} ref={section} className={styles.socials}
      aria-label={lang === "id" ? "Media sosial" : "What’s up on socials"} data-standalone={standalone || undefined}>
      <SocialObjects />
      <h2><span><b>What’s up</b></span> <span><i>On socials</i></span></h2>
      <div ref={fan} className={styles.fan} {...swipe}
        onPointerLeave={() => setActive(null)}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setActive(null); }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          const next = wrap((active ?? selected) + (event.key === "ArrowLeft" ? -1 : 1), photos.length);
          setSelected(next);
          fan.current?.querySelectorAll<HTMLElement>("[data-social-photo]")[next].focus({ preventScroll: true });
        }}>
        {!covered && photos.map((photo, index) => {
          const delta = index - center;
          const distance = index - (active ?? center);
          const side = Math.sign(distance);
          const mobile = wrap(index - selected + center, photos.length) - center;
          const shift = active == null ? 0 : side * ([0, 44, 24, 7][Math.abs(distance)] ?? 0)
            * (1 - Math.abs(delta) ** 2 / 10);
          const props = {
            id: !standalone && index === center ? "hobby-trigger" : undefined,
            className: styles.photo,
            "data-hobby-photo": standalone ? index : undefined,
            "data-social-photo": index,
            "data-position": mobile,
            "data-current": active === index,
            "aria-label": photo.alt,
            "aria-haspopup": "dialog" as const,
            draggable: false,
            style: {
              "--x": Math.sign(delta) * [0, 49, 99, 147][Math.abs(delta)],
              "--y": [0, 4, 11, 20][Math.abs(delta)],
              "--turn": delta * 7.2,
              "--scale": 1 - .067 * Math.abs(delta),
              "--layer": photos.length - Math.abs(delta),
              "--shift": shift,
              "--mobile": mobile,
              "--stack": Math.abs(delta),
            } as CSSProperties,
            onPointerMove: (event: React.PointerEvent) => {
              if (event.pointerType === "mouse") setActive(index);
            },
            onFocus: (event: React.FocusEvent) => {
              if (event.currentTarget.matches(":focus-visible")) {
                setSelected(index);
                setActive(index);
              }
            },
            onClick: (event: React.MouseEvent) => {
              if (event.detail && mobile && matchMedia("(max-width: 700px)").matches) {
                event.preventDefault();
                setSelected(index);
                return;
              }
              openPhoto?.(index);
            },
          };
          return openPhoto ? (
            <button key={photo.id} type="button" {...props}><Print photo={photo} /></button>
          ) : (
            <Link key={photo.id} href={prefixPath(lang, "/about/hobby") + "?photo=" + photo.id}
              prefetch={false} scroll={false} data-no-transition {...props}><Print photo={photo} /></Link>
          );
        })}
      </div>
      <footer>
        <p>{lang === "id" ? "Ikuti Herky di media sosial" : "Follow Herky on social media"}</p>
        <nav aria-label={lang === "id" ? "Profil Herky" : "Herky’s profiles"}>
          {profiles.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer">{name}</a>)}
        </nav>
      </footer>
    </section>
  );
}

function InlineSocials({ lang }: { lang: Lang }) {
  const inAlbum = usePathname().endsWith("/hobby");
  const query = useSearchParams();
  return <Socials lang={lang} covered={inAlbum && !query.has("photo")} />;
}

export function HobbyStack({ lang }: { lang: Lang }) {
  // Radix can hide siblings before this Suspense boundary hydrates.
  return (
    <div>
      <Suspense fallback={<Socials lang={lang} />}><InlineSocials lang={lang} /></Suspense>
    </div>
  );
}

function Viewer({ lang }: { lang: Lang }) {
  const photos = getHobbyPhotos(lang);
  const photoId = useSearchParams().get("photo");
  const initial = photos.findIndex((photo) => photo.id === photoId);
  const [index, setIndex] = useState(initial);
  const { cmdkOpen } = useUi();
  const closeHobby = useCloseHobby();
  const frame = useRef<HTMLDivElement>(null);
  const exit = useRef<HTMLButtonElement>(null);
  const openedFrom = useRef(initial);
  const closing = useRef(false);
  const standalone = initial === -1;
  const enlarged = index >= 0;
  const step = (offset: number) => setIndex((current) => wrap(current + offset, photos.length));
  const swipe = useSwipe(step);

  useLayoutEffect(() => {
    stopScroll();
    window.addEventListener("rh:veil-done", stopScroll);
    return () => {
      window.removeEventListener("rh:veil-done", stopScroll);
      startScroll();
    };
  }, []);

  const source = () => document.querySelector<HTMLElement>(
    (standalone ? "[data-hobby-gallery]" : "#socials") + ' [data-social-photo="' + openedFrom.current + '"]'
  );

  function zoom(reverse: boolean) {
    const node = frame.current;
    if (!node || prefersReducedMotion()) return;
    const card = source();
    const rect = card?.getBoundingClientRect();
    const from = rect && rect.top < innerHeight && rect.bottom > 0
      ? "translate(" + (rect.left + rect.width / 2 - innerWidth / 2) + "px," +
          (rect.top + rect.height / 2 - innerHeight / 2) + "px) scale(" + Math.min(1, rect.height / node.offsetHeight) + ")"
      : "scale(.94)";
    const timing = { duration: reverse ? 310 : 500, easing: "cubic-bezier(.2,.78,.18,1)", fill: "both" as const };
    const keyframes = [{ transform: from, opacity: .15 }, { transform: "none", opacity: 1 }];
    const animation = node.animate(reverse ? keyframes.reverse() : keyframes, timing);
    return animation;
  }

  const close = () => {
    if (cmdkOpen || closing.current) return;
    closing.current = true;
    const complete = () => {
      if (enlarged && standalone) {
        setIndex(-1);
        closing.current = false;
        requestAnimationFrame(() => source()?.focus({ preventScroll: true }));
      } else closeHobby();
    };
    const animation = zoom(true);
    if (animation) animation.onfinish = complete;
    else complete();
  };

  const mountFrame = (node: HTMLDivElement | null) => {
    frame.current = node;
    if (node && !node.hasAttribute("data-zoomed")) {
      node.setAttribute("data-zoomed", "");
      exit.current?.focus({ preventScroll: true });
      zoom(false);
    }
  };

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) close(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} data-lenis-prevent />
        <Dialog.Content className={styles.gallery} data-hobby data-hobby-gallery
          data-lenis-prevent aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            exit.current?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (!location.pathname.endsWith("/about")) return;
            const trigger = standalone ? document.getElementById("hobby-trigger") : source();
            trigger?.focus({ preventScroll: true });
          }}
          onEscapeKeyDown={(event) => { event.preventDefault(); close(); }}
          onKeyDown={(event) => {
            if (!enlarged || cmdkOpen || closing.current || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
            event.preventDefault();
            step(event.key === "ArrowLeft" ? -1 : 1);
          }}>
          <Dialog.Title className="sr-only">{lang === "id" ? "Media sosial" : "What’s up on socials"}</Dialog.Title>
          <button ref={exit} type="button" className={styles.close} data-close-hobby
            aria-label={lang === "id" ? "Tutup" : "Close"} onClick={close}>×</button>
          {standalone && <div className={styles.scroll} inert={enlarged}>
            <Socials lang={lang} openPhoto={(next) => { openedFrom.current = next; setIndex(next); }} />
          </div>}
          {enlarged && <div className={styles.enlarged} {...swipe} onClick={close}>
            <div ref={mountFrame} data-hobby-full className={styles.full} aria-live="polite">
              <Print key={photos[index].id} photo={photos[index]} full />
            </div>
          </div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function HobbyGallery({ lang }: { lang: Lang }) {
  return <Suspense><Viewer lang={lang} /></Suspense>;
}
