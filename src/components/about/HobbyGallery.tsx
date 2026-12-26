"use client";

import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useUi } from "@/context/UiContext";
import { getHobbyPhotos } from "@/data/hobby";
import type { Lang } from "@/data/types";
import { prefersReducedMotion, startScroll, stopScroll } from "@/engine";
import { useCloseHobby } from "@/engine/hobby";
import styles from "./HobbyGallery.module.css";

type Photo = ReturnType<typeof getHobbyPhotos>[number];

function Print({ photo, full = false }: { photo: Photo; full?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span data-error>{photo.alt}</span>;
  return <Image src={full ? photo.full : photo.thumb} alt={photo.alt} width={photo.width}
    height={photo.height} unoptimized loading="eager" onError={() => setFailed(true)}
    style={{ objectPosition: full ? "center" : photo.focus }} />;
}

export function HobbyGallery({ lang }: { lang: Lang }) {
  const photos = getHobbyPhotos(lang);
  const center = Math.floor(photos.length / 2);
  const [selected, setSelected] = useState(center);
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const photo = photos[hovered ?? selected];
  const { cmdkOpen } = useUi();
  const closeHobby = useCloseHobby();
  const id = lang === "id";
  const panel = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const closeButton = useRef<HTMLButtonElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const restorePhotoFocus = useRef(false);

  useLayoutEffect(() => {
    if (!expanded && restorePhotoFocus.current) {
      restorePhotoFocus.current = false;
      buttons.current[selected]?.focus({ preventScroll: true });
    }
  }, [expanded, selected]);

  useLayoutEffect(() => {
    stopScroll();
    window.addEventListener("rh:veil-done", stopScroll);
    return () => {
      window.removeEventListener("rh:veil-done", stopScroll);
      startScroll();
    };
  }, []);

  const fly = (out: boolean) => {
    const trigger = document.getElementById("hobby-trigger");
    const sheet = panel.current;
    if (!trigger || !sheet || prefersReducedMotion()) return;
    const rect = trigger.getBoundingClientRect();
    const x = rect.left + rect.width / 2 - innerWidth / 2;
    const y = rect.top + rect.height / 2 - innerHeight / 2;
    const transform = `translate(${x}px,${y}px) rotate(8deg) scale(${rect.width / sheet.offsetWidth})`;
    const options = {
      duration: out ? 520 : 720, fill: "forwards" as const,
      easing: out ? "cubic-bezier(.55,.04,.67,.9)" : "cubic-bezier(.18,.84,.21,1)",
    };
    overlay.current?.animate({ opacity: out ? [1, 0] : [0, 1] }, options);
    return sheet.animate(out ? { transform, opacity: .1 } : { transform: [transform, "none"] }, options);
  };

  const step = (offset: number, focus = false) => {
    const index = (selected + offset + photos.length) % photos.length;
    restorePhotoFocus.current = focus && !expanded;
    setHovered(null);
    setSelected(index);
  };

  const close = () => {
    if (cmdkOpen || !panel.current || panel.current.dataset.exiting) return;
    if (expanded) {
      restorePhotoFocus.current = true;
      setExpanded(false);
      return;
    }
    panel.current.dataset.exiting = "true";
    const animation = fly(true);
    if (animation) animation.onfinish = closeHobby;
    else closeHobby();
  };

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) close(); }}>
      <Dialog.Portal>
        <Dialog.Overlay ref={overlay} className={styles.overlay} data-lenis-prevent />
        <Dialog.Content data-hobby data-hobby-gallery className={styles.gallery}
          data-lenis-prevent aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            fly(false);
            buttons.current[center]?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (location.pathname.endsWith("/about")) {
              document.getElementById("hobby-trigger")?.focus({ preventScroll: true });
            }
          }}
          onEscapeKeyDown={(event) => { event.preventDefault(); close(); }}
          onClick={(event) => { if (event.target === event.currentTarget) close(); }}
          onKeyDown={(event) => {
            if (cmdkOpen || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
            event.preventDefault();
            step(event.key === "ArrowRight" ? 1 : -1, true);
          }}>
          <div ref={panel} className={styles.paper} data-expanded={expanded}>
            <Dialog.Title>{id ? "Hobi" : "Hobby"}</Dialog.Title>
            <button ref={closeButton} className={styles.close} type="button" data-close-hobby
              aria-label={expanded ? (id ? "Tutup foto" : "Close photo") : (id ? "Tutup galeri" : "Close gallery")}
              onClick={close}>×</button>
            <div className={styles.stage}
              onPointerDown={(event) => {
                swiped.current = false;
                if (event.pointerType !== "mouse") swipe.current = { x: event.clientX, y: event.clientY };
              }}
              onPointerCancel={() => { swipe.current = null; }}
              onPointerUp={(event) => {
                if (!swipe.current) return;
                const dx = event.clientX - swipe.current.x;
                const dy = event.clientY - swipe.current.y;
                swipe.current = null;
                if (Math.abs(dx) > Math.max(36, Math.abs(dy))) {
                  swiped.current = true;
                  step(dx < 0 ? 1 : -1);
                }
              }}>
              <div className={styles.fan} inert={expanded} onPointerLeave={() => setHovered(null)}>
                {photos.map((item, index) => {
                  const delta = index - center;
                  const mobile = (index - selected + center + photos.length) % photos.length - center;
                  const distance = index - (hovered ?? selected);
                  const shift = Math.sign(distance) * Math.max(0, 3 - Math.abs(distance));
                  return (
                    <button key={item.id} ref={(node) => { buttons.current[index] = node; }}
                      type="button" data-hobby-photo={index} data-position={mobile}
                      data-current={distance === 0} aria-label={item.caption}
                      className={styles.photo}
                      style={{ "--delta": delta, "--mobile": mobile, "--depth": delta ** 2,
                        "--layer": 4 - Math.abs(delta), "--shift": shift } as CSSProperties}
                      onPointerMove={(event) => { if (event.pointerType === "mouse") setHovered(index); }}
                      onPointerLeave={() => setHovered(null)}
                      onFocus={() => { setSelected(index); setHovered(null); }}
                      onClick={(event) => {
                        if (event.detail && swiped.current) return;
                        setSelected(index);
                        setHovered(null);
                        setExpanded(true);
                        closeButton.current?.focus({ preventScroll: true });
                      }}>
                      <span className={styles.print}><Print photo={item} /></span>
                    </button>
                  );
                })}
              </div>
              {expanded && <div data-hobby-full className={styles.full}>
                <Print key={photo.id} photo={photo} full />
              </div>}
            </div>
            <div className={styles.controls}>
              <button type="button" data-hobby-prev aria-label={id ? "Foto sebelumnya" : "Previous photo"}
                onClick={() => step(-1)}>←</button>
              <p aria-live="polite"><strong>{photo.title}</strong><span>{photo.caption}</span></p>
              <button type="button" data-hobby-next aria-label={id ? "Foto berikutnya" : "Next photo"}
                onClick={() => step(1)}>→</button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
