"use client";

import { useLayoutEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useUi } from "@/context/UiContext";
import { getDictionary, SITE_META } from "@/data/site";
import type { Lang } from "@/data/types";
import { prefersReducedMotion, startScroll, stopScroll } from "@/engine";
import { onVeilReveal } from "@/engine/veil";
import { Postcard, Vinyl, useSpotify } from "./DeskObjects";
import { holdPiece, makeRoom } from "./deskMotion";
import { useVinylDeck } from "./VinylDeck";
import { Activity, type ActivitySelection } from "./Activity";
import { AboutLetter, type Panel } from "./AboutLetter";
import styles from "./AboutDesk.module.css";

type Item = "postcard" | "activity" | "vinyl";

// The desk and its dialog mount separate cards. Remember the choice across client-side trips to Record.
let lastActivity: ActivitySelection = { source: "github", selected: 2 };

function ObjectTrigger({ label, select }: { label: string; select: () => void }) {
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const held = useRef<ReturnType<typeof holdPiece> | null>(null);
  const release = () => {
    held.current?.release();
    held.current = null;
  };
  useLayoutEffect(() => {
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("blur", release);
      release();
    };
  }, []);
  return (
    <button type="button" data-open-object aria-label={label} aria-haspopup="dialog"
      className={styles.trigger}
      onPointerDown={(event) => {
        drag.current = null;
        if (event.pointerType !== "mouse" || event.button !== 0 || prefersReducedMotion()) return;
        drag.current = { x: event.clientX, y: event.clientY, moved: false };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const x = event.clientX - drag.current.x;
        const y = event.clientY - drag.current.y;
        if (Math.hypot(x, y) <= 6 && !drag.current.moved) return;
        drag.current.moved = true;
        held.current ??= holdPiece(event.currentTarget);
        held.current.move(x, y);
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
  const { cmdkOpen } = useUi();
  const [active, setActive] = useState<Item | null>(null);
  const [returning, setReturning] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [activity, setActivity] = useState(lastActivity);
  const desk = useRef<HTMLElement>(null);
  const spotify = useSpotify(desk, active === "vinyl");
  const attach = useVinylDeck(spotify);
  const sheet = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const lastItem = useRef<Item>("postcard");
  const lastPanel = useRef<Panel | null>(null);
  const flight = useRef<Animation | null>(null);
  const shade = useRef<Animation | null>(null);
  const id = lang === "id";
  const labels = {
    postcard: id ? "Kartu pos Rizky" : "Rizky’s postcard",
    activity: id ? "Aktivitas" : "Activity",
    vinyl: id ? "Pemutar vinil" : "Record player",
  };

  useLayoutEffect(() => {
    const root = desk.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (root.dataset.covered || reduced.matches) return;
    const arrivals: Animation[] = [];
    const cancel = onVeilReveal(() => {
      if (root.dataset.covered || location.hash || scrollY > 1 || reduced.matches) return;
      const compact = matchMedia("(max-width: 1059px)").matches;
      root.querySelectorAll<HTMLElement>("[data-slot]").forEach((slot, i) => {
        const rect = slot.getBoundingClientRect();
        const x = compact ? 0 : (innerWidth / 2 - rect.left - rect.width / 2) * .35;
        const y = compact ? innerHeight * .12 : innerHeight - rect.top + 24;
        const delay = i * 140;
        const fill = "backwards";
        arrivals.push(slot.animate([
          { translate: `${x}px ${y}px`, opacity: compact ? 0 : 1 },
          { translate: "0 0", opacity: 1 },
        ], {
          duration: compact ? 850 : 1150, delay,
          easing: "cubic-bezier(.16,1,.3,1)", fill,
        }));
        if (!compact) {
          arrivals.push(slot.animate(
            { rotate: [`${Math.sign(x) * 4}deg`, "0deg"] },
            { duration: 1035, delay: delay + 100, easing: "cubic-bezier(.22,.61,.36,1)", fill },
          ), slot.animate(
            { scale: [1.02, 1] },
            { duration: 450, delay: delay + 575, easing: "ease-out", fill },
          ));
        }
      });
    });
    const finish = () => {
      cancel();
      arrivals.splice(0).forEach(animation => animation.cancel());
    };
    root.addEventListener("pointerdown", finish, { once: true });
    root.addEventListener("focusin", finish, { once: true });
    reduced.addEventListener("change", finish);
    return () => {
      finish();
      root.removeEventListener("pointerdown", finish);
      root.removeEventListener("focusin", finish);
      reduced.removeEventListener("change", finish);
    };
  }, []);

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
  const open = (item: Item) => {
    lastItem.current = item;
    const anchor = slot();
    if (!active && anchor) {
      anchor.style.height = `${anchor.offsetHeight}px`;
      makeRoom(anchor);
    }
    setActive(item);
  };
  const move = (exiting: boolean) => {
    const card = front.current;
    const anchor = slot();
    if (!card || !anchor || prefersReducedMotion()) return;
    const from = getComputedStyle(card).transform;
    const opacity = backdrop.current ? getComputedStyle(backdrop.current).opacity : "1";
    flight.current?.cancel();
    shade.current?.cancel();
    const rect = anchor.getBoundingClientRect();
    const current = card.getBoundingClientRect();
    const x = rect.left + rect.width / 2 - (current.left + current.width / 2);
    const y = rect.top + rect.height / 2 - (current.top + current.height / 2);
    const angle = getComputedStyle(anchor).getPropertyValue("--angle");
    const transform = `translate(${x}px, ${y}px) rotate(${angle}) scale(${rect.width / current.width}, ${rect.height / current.height})`;
    const options = {
      duration: exiting ? 650 : 800,
      easing: "cubic-bezier(.16,1,.3,1)",
      fill: exiting ? "forwards" as const : "none" as const,
    };
    shade.current = backdrop.current?.animate({ opacity: exiting ? [opacity, "0"] : ["0", "1"] }, { duration: 300, easing: "ease-out", fill: options.fill }) ?? null;
    flight.current = card.animate({ transform: exiting ? [from, transform] : [transform, "none"] }, options);
    if (exiting && lastItem.current !== "vinyl") {
      // Blend the last part of the flight into the desk's actual stacking order.
      // The calendar sits above the postcard here, and the compact graph loses its colour.
      const delay = 360;
      anchor.animate({ visibility: ["hidden", "hidden"] }, { duration: delay });
      card.animate({ opacity: [1, 0] }, { delay, duration: options.duration - delay, fill: "forwards" });
    }
    return flight.current;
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
        { duration: 340, easing: "cubic-bezier(.22,.61,.36,1)", fill: "forwards" }
      ).onfinish = finish;
      return;
    }
    if (front.current.dataset.exiting) return;
    front.current.dataset.exiting = "true";
    const animation = move(true);
    if (!animation) return setActive(null);
    setReturning(true);
    animation.onfinish = () => {
      setReturning(false);
      setActive(null);
    };
  };
  const piece = (item: Item, focused = false) => {
    if (item === "postcard") return <Postcard lang={lang} open={setPanel} />;
    if (item === "vinyl") return <Vinyl lang={lang} spotify={spotify} attach={attach} />;
    return <Activity lang={lang} focused={focused} selection={activity}
      onSelect={choice => {
        lastActivity = choice;
        setActivity(choice);
      }} />;
  };

  return (
    <section data-desk ref={desk} className={styles.desk} data-focused={returning ? undefined : active || undefined}
      data-covered={cmdkOpen || undefined}
      aria-label={getDictionary(lang).aboutPage.title}>
      <h1 className="sr-only">{SITE_META.name}</h1>
      {(["postcard", "activity", "vinyl"] as const).map((item) => (
        <div key={item} data-slot={item} className={styles.slot}>
          {(active !== item || (returning && item !== "vinyl")) && (
            <div data-object={item} className={styles.piece}>
              {active !== item && <ObjectTrigger label={labels[item]} select={() => open(item)} />}
              <div inert>{piece(item)}</div>
            </div>
          )}
        </div>
      ))}
      <Dialog.Root open={!!active} onOpenChange={(value) => { if (!value) close(); }}>
        {active && <Dialog.Portal>
          <Dialog.Overlay ref={backdrop} className={styles.backdrop} data-lenis-prevent />
          <Dialog.Content className={styles.focus} data-lenis-prevent aria-describedby={undefined}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              move(false);
              front.current?.querySelector<HTMLElement>('[data-open-panel="letter"], [data-activity-toggle], [data-spotify-link]')
                ?.focus({ preventScroll: true });
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              slot()?.style.removeProperty("height");
              slot()?.querySelector<HTMLButtonElement>("[data-open-object]")?.focus({ preventScroll: true });
            }}
            onEscapeKeyDown={(event) => { event.preventDefault(); close(); }}
            onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
            <Dialog.Title className="sr-only">{labels[active]}</Dialog.Title>
            <div ref={front} className={styles.piece} data-object={active} tabIndex={-1} inert={!!panel}
              onClickCapture={(event) => {
                if (front.current?.dataset.exiting || (event.detail > 0 && Number(flight.current?.currentTime) < 180
                  && flight.current?.playState === "running")) {
                  event.preventDefault();
                  event.stopPropagation();
                }
              }}>
              {piece(active, true)}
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
