"use client";

import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { useUi } from "@/context/UiContext";
import { getHobbyPhotos } from "@/data/hobby";
import { getDictionary, prefixPath } from "@/data/site";
import type { Lang } from "@/data/types";
import { prefersReducedMotion, startScroll, stopScroll } from "@/engine";
import { Postcard, Activity, Vinyl } from "./DeskObjects";
import { AboutLetter, type Panel } from "./AboutLetter";
import styles from "./AboutDesk.module.css";

type Item = "postcard" | "activity" | "vinyl";

function ObjectTrigger({ label, select }: { label: string; select: () => void }) {
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const release = (event: PointerEvent<HTMLButtonElement>) => {
    const piece = event.currentTarget.parentElement!;
    piece.removeAttribute("data-dragging");
    piece.style.removeProperty("translate");
  };
  return (
    <button type="button" data-open-object aria-label={label} aria-haspopup="dialog"
      className={styles.trigger}
      onPointerDown={(event) => {
        drag.current = null;
        if (event.pointerType !== "mouse" || event.button !== 0) return;
        drag.current = { x: event.clientX, y: event.clientY, moved: false };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const x = event.clientX - drag.current.x;
        const y = event.clientY - drag.current.y;
        if (Math.hypot(x, y) <= 6 && !drag.current.moved) return;
        drag.current.moved = true;
        const piece = event.currentTarget.parentElement!;
        piece.dataset.dragging = "true";
        piece.style.translate = `${x}px ${y}px`;
      }}
      onLostPointerCapture={release}
      onClick={(event) => {
        if (!event.detail || !drag.current?.moved) select();
        drag.current = null;
      }}
    />
  );
}

export function AboutDesk({ lang }: { lang: Lang }) {
  const album = usePathname().endsWith("/hobby");
  const { cmdkOpen } = useUi();
  const [active, setActive] = useState<Item | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [green, setGreen] = useState(false);
  const [track, setTrack] = useState(0);
  const desk = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const lastItem = useRef<Item>("postcard");
  const lastPanel = useRef<Panel | null>(null);
  const id = lang === "id";
  const labels = {
    postcard: id ? "Kartu pos Rizky" : "Rizky’s postcard",
    activity: id ? "Aktivitas" : "Activity",
    vinyl: id ? "Vinil MotionLab" : "MotionLab vinyl",
  };
  const prints = getHobbyPhotos(lang);
  if (album && active) {
    setActive(null);
    setPanel(null);
  }

  useLayoutEffect(() => {
    if (!active) return;
    stopScroll();
    return () => startScroll();
  }, [active]);

  useLayoutEffect(() => {
    if (!panel && lastPanel.current) {
      front.current?.querySelector<HTMLButtonElement>(
        `[data-open-panel="${lastPanel.current}"]`)?.focus({ preventScroll: true });
    }
    lastPanel.current = panel;
  }, [panel]);

  const slot = () => desk.current?.querySelector<HTMLElement>(`[data-slot="${lastItem.current}"]`);
  const open = (item: Item, detail: Panel | null = null) => {
    lastItem.current = item;
    const anchor = slot();
    if (!active && anchor) anchor.style.height = `${anchor.offsetHeight}px`;
    setActive(item);
    setPanel(detail);
  };
  const selectPanel = (name: Panel) => open("postcard", name);
  const move = (exiting: boolean) => {
    const card = front.current;
    const anchor = slot();
    if (!card || !anchor || prefersReducedMotion()) return;
    const rect = anchor.getBoundingClientRect();
    const current = card.getBoundingClientRect();
    const x = rect.left + rect.width / 2 - (current.left + current.width / 2);
    const y = rect.top + rect.height / 2 - (current.top + current.height / 2);
    const angle = getComputedStyle(anchor).getPropertyValue("--angle");
    const transform = `translate(${x}px, ${y}px) rotate(${angle}) scale(${rect.width / current.width})`;
    const options = {
      duration: exiting ? 700 : 800,
      easing: "cubic-bezier(.18,.84,.21,1)",
      fill: "forwards" as const,
    };
    backdrop.current?.animate({ opacity: exiting ? [1, 0] : [0, 1] }, options);
    return card.animate(exiting ? { transform } : { transform: [transform, "none"] }, options);
  };
  const close = () => {
    if (cmdkOpen || !front.current) return;
    if (panel) {
      const detail = sheet.current;
      if (!detail || detail.dataset.exiting) return;
      detail.dataset.exiting = "true";
      const finish = () => setPanel(null);
      if (prefersReducedMotion()) finish();
      else detail.animate(
        { opacity: 0, transform: "translateY(10svh)" },
        { duration: 340, easing: "ease-in", fill: "forwards" }
      ).onfinish = finish;
      return;
    }
    if (front.current.dataset.exiting) return;
    front.current.dataset.exiting = "true";
    const animation = move(true);
    if (animation) animation.onfinish = () => setActive(null);
    else setActive(null);
  };
  const pieces: Record<Item, ReactNode> = {
    postcard: <Postcard lang={lang} open={selectPanel} />,
    activity: <Activity lang={lang} focused={active === "activity"} green={green}
      toggle={() => setGreen(!green)} />,
    vinyl: <Vinyl lang={lang} focused={active === "vinyl"} track={track} select={setTrack} />,
  };

  return (
    <section data-desk ref={desk} className={styles.desk} data-focused={active || undefined}
      aria-label={getDictionary(lang).aboutPage.title}>
      {(["postcard", "activity", "vinyl"] as const).map((item) => (
        <div key={item} data-slot={item} className={styles.slot}>
          {active !== item && (
            <div data-object={item} className={styles.piece}>
              <ObjectTrigger label={labels[item]} select={() => open(item)} />
              {pieces[item]}
            </div>
          )}
        </div>
      ))}
      <Link id="hobby-trigger" className={styles.prints} data-no-transition
        href={prefixPath(lang, "/about/hobby")} scroll={false}>
        {[2, 1, 3].map((index) => {
          const photo = prints[index];
          return <Image key={photo.id} src={photo.thumb} alt="" width={photo.width} height={photo.height}
            unoptimized loading="eager" style={{ objectPosition: photo.focus }} />;
        })}
        <span>{id ? "Hobi" : "Hobby"}</span>
      </Link>
      <Dialog.Root open={!!active} onOpenChange={(value) => { if (!value) close(); }}>
        {active && <Dialog.Portal>
          <Dialog.Overlay ref={backdrop} className={styles.backdrop} data-lenis-prevent />
          <Dialog.Content className={styles.focus} data-lenis-prevent aria-describedby={undefined}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              move(false);
              (sheet.current || front.current)?.focus({ preventScroll: true });
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              slot()?.style.removeProperty("height");
              if (!location.pathname.endsWith("/hobby")) {
                slot()?.querySelector<HTMLButtonElement>("[data-open-object]")?.focus({ preventScroll: true });
              }
            }}
            onEscapeKeyDown={(event) => { event.preventDefault(); close(); }}
            onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
            <Dialog.Title className="sr-only">{labels[active]}</Dialog.Title>
            <div ref={front} className={styles.piece} data-object={active} tabIndex={-1} inert={!!panel}>
              {pieces[active]}
            </div>
            <button type="button" className={styles.close} data-close-object inert={!!panel}
              onClick={close} aria-label={id ? "Tutup objek" : "Close object"}>×</button>
            {panel && (
              <div className={styles.panelScrim}
                onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
                <div ref={sheet} data-panel={panel} className={styles.sheet} data-lenis-prevent
                  role="dialog" aria-modal="true" aria-labelledby="desk-panel-title" tabIndex={-1}>
                  <button type="button" data-close-panel className={styles.close} autoFocus
                    onClick={close} aria-label={id ? "Tutup lembar" : "Close panel"}>×</button>
                  <AboutLetter lang={lang} panel={panel} />
                </div>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>}
      </Dialog.Root>
    </section>
  );
}
