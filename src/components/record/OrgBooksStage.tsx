"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { useUi } from "@/context/UiContext";
import { cleanup, enter, skipNextVeilEnter } from "@/engine";
import { consumeSkipVeilEnter } from "@/engine/veilBypass";
import { prefersReducedMotion } from "@/engine/env";
import {
  RELAY_TIMINGS,
  clearDossierRelay,
  consumeDossierRelay,
  nextRecordInfoState,
  startDossierRelayIn,
} from "./dossierFlight";
import { arrangeRack, BookVolume } from "./BookVolume";
import { RecordEmblem } from "./RecordEmblem";
import type { DossierUiLabels, ExperienceDossierBook } from "@/data/dossiers";
import type { Lang } from "@/data/types";
import styles from "./Shelf.module.css";

export function OrgBooksStage({
  books,
  lang,
  labels,
}: {
  books: ExperienceDossierBook[];
  lang: Lang;
  labels: DossierUiLabels;
}) {
  const router = useRouter();
  const { cmdkOpen } = useUi();
  const [activeIdx, setActiveIdx] = useState(0);
  const [emblem, setEmblem] = useState<{ index: number; spin: boolean } | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [infoState, setInfoState] = useState({ pinned: false, hovered: false });
  const infoOpen = infoState.pinned || infoState.hovered;
  const [flight, setFlight] = useState<"extracting" | "refiling" | null>(null);
  const [failed, setFailed] = useState(false);
  const rack = useRef<HTMLDivElement>(null);
  const locked = useRef(false);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const track = useRef({
    position: 0, target: 0, spread: 0, spreadTarget: 0,
    settled: 0, pending: false, centerOnPress: false,
    pointer: -1, startX: 0, startY: 0, startPosition: 0, dragged: false,
  });
  const focusedBook = books[activeIdx];
  const draw = useCallback(() => {
    const { position, spread } = track.current;
    if (rack.current) arrangeRack(rack.current, position, spread);
  }, []);

  useEffect(() => {
    router.prefetch(focusedBook.href);
  }, [focusedBook, router]);

  useEffect(() => {
    track.current.spreadTarget = hoveredIdx === activeIdx || flight ? 1 : 0;
  }, [hoveredIdx, activeIdx, flight]);

  const snapTo = (index: number, focus = false) => {
    const next = Math.max(0, Math.min(books.length - 1, index));
    const st = track.current;
    if (wheelTimer.current) clearTimeout(wheelTimer.current);
    wheelTimer.current = null;
    if (st.target !== next) {
      setEmblem(null);
      st.pending = true;
    }
    st.target = next;
    setActiveIdx(next);
    if (focus) (rack.current?.children[next] as HTMLElement)?.focus({ preventScroll: true });
    if (prefersReducedMotion()) {
      track.current.position = next;
      draw();
    }
  };

  useLayoutEffect(() => {
    const el = rack.current;
    if (!el) return;
    const returned = consumeDossierRelay("back");
    const slug = returned?.slug ?? history.state?.recordSelection ?? new URLSearchParams(location.search).get("focus");
    const index = Math.max(0, books.findIndex((b) => b.slug === slug));
    const st = track.current;
    const selected = el.children[index] as HTMLElement;
    const cover = selected.querySelector<HTMLElement>(".book-3d__cover")!;
    const sheet = selected.querySelector<HTMLElement>(".book-3d__sheet")!;
    const animate = returned && !prefersReducedMotion();
    st.position = st.target = st.settled = index;
    st.pending = false;
    st.spread = st.spreadTarget = animate ? 1 : 0;
    st.pointer = -1;
    locked.current = Boolean(animate);
    draw();

    const restoreFocus = () => {
      locked.current = false;
      setFlight(null);
      if (!document.querySelector('[role="dialog"]:not([hidden])')) selected.focus({ preventScroll: true });
    };

    const frame = requestAnimationFrame(() => {
      setActiveIdx(index);
      setEmblem({ index, spin: false });
      setFlight(animate ? "refiling" : null);
      if (!animate && slug === books[index]?.slug) restoreFocus();
    });

    if (animate) {
      gsap.set(cover, { rotateY: -54, z: 2 });
      gsap.set(sheet, { x: 42, y: innerHeight * 0.68, z: -1, rotation: 1.5 });
      animation.current = gsap.timeline({
        onComplete: () => {
          gsap.set([cover, sheet], { clearProps: "transform" });
          restoreFocus();
        },
      })
        .to(sheet, { x: 0, y: 0, rotation: 0, duration: RELAY_TIMINGS.bookRefileDuration, ease: "expo.out" })
        .to(cover, { rotateY: 0, duration: 0.42, ease: "power3.out" }, 0.31);
    }

    const tick = (_time: number, deltaMs: number) => {
      if (st.pending && st.pointer === -1 && !wheelTimer.current && Math.abs(st.position - st.target) <= 0.075) {
        setEmblem({ index: st.target, spin: st.target !== st.settled });
        st.settled = st.target;
        st.pending = false;
      }
      if (st.position === st.target && st.spread === st.spreadTarget) return;
      const dt = Math.min(deltaMs, 50);
      const ease = (current: number, end: number, tau: number) =>
        Math.abs(current - end) < 0.0008 || prefersReducedMotion()
          ? end
          : end + (current - end) * Math.exp(-dt / tau);
      st.spread = ease(st.spread, st.spreadTarget, 90);
      if (st.pointer === -1) st.position = ease(st.position, st.target, 84);
      draw();
    };

    gsap.ticker.add(tick);
    const observer = new ResizeObserver(draw);
    observer.observe(el);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      gsap.ticker.remove(tick);
      animation.current?.kill();
      gsap.set([cover, sheet], { clearProps: "transform" });
      if (wheelTimer.current) clearTimeout(wheelTimer.current);
      if (navTimer.current) clearTimeout(navTimer.current);
    };
  }, [draw, books]);

  const extractBook = (book: ExperienceDossierBook) => {
    if (locked.current || cmdkOpen) return;
    const el = rack.current?.children[book.index];
    if (!el) return;
    const cover = el.querySelector<HTMLElement>(".book-3d__cover")!;
    const sheet = el.querySelector<HTMLElement>(".book-3d__sheet")!;
    locked.current = true;
    setFlight("extracting");
    setFailed(false);
    snapTo(book.index);
    router.prefetch(book.href);

    const navigate = () => {
      history.replaceState({ ...history.state, recordSelection: book.slug }, "");
      startDossierRelayIn(book.slug);
      cleanup();
      skipNextVeilEnter();
      router.push(book.href, { scroll: false });
      navTimer.current = setTimeout(() => {
        if (!el.isConnected || location.pathname === book.href) return;
        clearDossierRelay();
        consumeSkipVeilEnter();
        gsap.set([cover, sheet], { clearProps: "transform" });
        locked.current = false;
        setFlight(null);
        setFailed(true);
        void enter({ transition: false, scrollTop: false });
      }, 10000);
    };

    if (prefersReducedMotion()) {
      navigate();
      return;
    }

    animation.current = gsap.timeline()
      .to(cover, { rotateY: -54, z: 2, duration: 0.34, ease: "power3.out" })
      .to(sheet, {
        x: 42, y: innerHeight * 0.68, rotation: 1.5,
        duration: RELAY_TIMINGS.bookDiveDuration, ease: "power2.in",
      }, RELAY_TIMINGS.bookDiveLeadMs / 1000)
      .call(navigate, [], RELAY_TIMINGS.bookDiveLeadMs / 1000 + RELAY_TIMINGS.bookDiveDuration * Math.cbrt(0.45));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (locked.current || cmdkOpen || e.button !== 0 || !e.isPrimary) return;
    const st = track.current;
    st.pointer = e.pointerId;
    st.startX = e.clientX;
    st.startY = e.clientY;
    st.startPosition = st.position;
    st.dragged = false;
    const pressed = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-book-slug]");
    st.centerOnPress = pressed?.dataset.bookSlug === focusedBook.slug && Math.abs(st.position - activeIdx) <= 0.08;
    pressed?.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = track.current;
    if (st.pointer !== e.pointerId) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    if (!st.dragged && Math.hypot(dx, dy) > 7) {
      st.dragged = true;
      st.pending = true;
      setEmblem(null);
      e.currentTarget.setPointerCapture(e.pointerId);
      setHoveredIdx(null);
    }
    if (!st.dragged || Math.abs(dx) < Math.abs(dy)) return;
    const unit = e.currentTarget.clientWidth < 680 ? 158 : 220;
    st.position = Math.max(-0.32, Math.min(books.length - 0.68, st.startPosition - dx / unit));
    draw();
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = track.current;
    if (st.pointer !== e.pointerId) return;
    st.pointer = -1;
    if (st.dragged) snapTo(Math.round(st.position));
  };

  const onWheel = (e: React.WheelEvent) => {
    if (locked.current || cmdkOpen || e.ctrlKey || track.current.pointer !== -1) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 2) return;
    const st = track.current;
    const target = Math.max(0, Math.min(books.length - 1, st.target + delta * 0.0054));
    if (target === st.target) return;
    st.target = target;
    st.pending = true;
    setEmblem(null);
    if (wheelTimer.current) clearTimeout(wheelTimer.current);
    wheelTimer.current = setTimeout(() => snapTo(Math.round(st.target)), 130);
  };

  const onStageKeyDown = (e: React.KeyboardEvent) => {
    if (locked.current || cmdkOpen || e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey) return;
    const keys: Record<string, number> = {
      ArrowLeft: activeIdx - 1, ArrowRight: activeIdx + 1, Home: 0, End: books.length - 1,
    };
    if (e.key in keys) {
      e.preventDefault();
      snapTo(keys[e.key], true);
    } else if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
      e.preventDefault();
      extractBook(focusedBook);
    }
  };

  return (
    <section className={`record-stage ${styles.shelf}`} aria-labelledby="record-stage-heading" onWheel={onWheel}>
      <h1 id="record-stage-heading" className="sr-only">{labels.shelfHeading}</h1>
      <div
        className="books-stage" data-books-stage tabIndex={0}
        role="region" aria-label={labels.shelfHeading}
        onKeyDown={onStageKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) finishDrag(event);
        }}
        onPointerLeave={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) finishDrag(event);
          setHoveredIdx(null);
        }}
      >
        <div
          className={`books-stage__halftone ${hoveredIdx !== null || flight ? "is-active" : ""}`}
          aria-hidden="true"
        />
        <div className={`books-stage__rack ${styles.rack}`} ref={rack}>
          {books.map((book, idx) => {
            const selected = idx === activeIdx;
            const peeking = selected && hoveredIdx === idx;
            return (
              <button
                key={book.id} type="button" data-book-slug={book.slug}
                data-extracting={selected && flight === "extracting" || undefined}
                data-refiling={selected && flight === "refiling" || undefined}
                data-peeking={peeking || undefined}
                className={`book-3d book-3d--${book.tone} ${styles.book} ${selected ? "is-center" : ""} ${peeking ? "is-peeking" : ""} ${selected && flight ? "is-" + flight : ""}`}
                onClick={(e) => {
                  const st = track.current;
                  if (locked.current || (e.detail && st.dragged)) return;
                  if (!selected || (e.detail && !st.centerOnPress)) snapTo(idx);
                  else extractBook(book);
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "touch" && track.current.pointer === -1) {
                    setHoveredIdx(idx);
                    router.prefetch(book.href);
                  }
                }}
                onPointerLeave={() => setHoveredIdx((cur) => cur === idx ? null : cur)}
                onFocus={() => {
                  if (track.current.pointer !== -1 || locked.current) return;
                  setHoveredIdx(idx);
                  snapTo(idx);
                }}
                onBlur={() => setHoveredIdx((cur) => cur === idx ? null : cur)}
                aria-current={selected || undefined}
                aria-label={`${book.num} ${book.org} · ${book.role} · ${book.period}`}
              >
                <BookVolume book={book} />
              </button>
            );
          })}
        </div>
        <RecordEmblem rack={rack} selection={flight === "extracting" ? null : emblem} />
      </div>
      <div
        className={`record-info-anchor ${infoOpen ? "is-open" : ""} ${flight ? "is-busy" : ""}`}
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") setInfoState((s) => nextRecordInfoState(s, "hover_on"));
        }}
        onPointerLeave={() => setInfoState((s) => nextRecordInfoState(s, "hover_off"))}
        onKeyDown={(e) => {
          if (e.key === "Escape") setInfoState({ pinned: false, hovered: false });
        }}
      >
        <button
          type="button" className="record-info-btn" data-record-info
          aria-expanded={infoOpen}
          aria-label={`${focusedBook.num} ${focusedBook.org} (${focusedBook.role})`}
          onClick={() => setInfoState((s) => nextRecordInfoState(s, "click"))}
        >
          <span className="record-info-btn__ring" aria-hidden="true">i</span>
        </button>
        <div className="record-info-card" role="status" aria-live="polite">
          <strong className="record-info-card__title">{focusedBook.org}</strong>
          <div className="record-info-card__tags">
            <span>{focusedBook.num} / 0{books.length}</span>
            <span>{focusedBook.period}</span>
            <span>{focusedBook.role}</span>
          </div>
        </div>
      </div>
      {failed && (
        <a href={focusedBook.href} className={styles.error}>
          {lang === "id" ? "Coba buka lagi" : "Try opening again"} · {focusedBook.org}
        </a>
      )}
    </section>
  );
}
