"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { BrandIcon } from "@/components/BrandIcon";
import { prefersReducedMotion } from "@/engine/env";
import { OrgBookReader } from "./OrgBookReader";
import type {
  DossierUiLabels,
  ExperienceDossierBook,
} from "@/data/dossiers";
import type { Lang } from "@/data/types";

export function OrgBooksStage({
  books,
  lang,
  labels,
}: {
  books: ExperienceDossierBook[];
  lang: Lang;
  labels: DossierUiLabels;
}) {
  const [filter, setFilter] = useState<"all" | "work" | "org">("all");
  const [activeIdx, setActiveIdx] = useState(0);
  const [openBook, setOpenBook] = useState<ExperienceDossierBook | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const bookElsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const trackStateRef = useRef({
    pos: 0,
    target: 0,
    dragging: false,
    startX: 0,
    startY: 0,
    startPos: 0,
    lockedAxis: null as "x" | "y" | null,
    movedPx: 0,
  });

  const visibleBooks = useMemo(() => {
    if (filter === "all") return books;
    return books.filter((b) => b.category === filter);
  }, [books, filter]);

  const safeIdx = Math.min(activeIdx, Math.max(0, visibleBooks.length - 1));
  const focusedBook = visibleBooks[safeIdx] || visibleBooks[0];

  const applyTransforms = useCallback((pos: number, count: number) => {
    const stageW = stageRef.current?.clientWidth || 1100;
    const mobile = stageW < 680;
    const spacing = mobile
      ? Math.min(205, stageW * 0.56)
      : Math.min(268, stageW * 0.25);

    for (let i = 0; i < count; i++) {
      const el = bookElsRef.current[i];
      if (!el) continue;
      const d = i - pos;
      const absD = Math.abs(d);
      const sign = d < 0 ? -1 : 1;

      const tx =
        d * spacing * (absD > 1 ? 1 - Math.min(0.22, (absD - 1) * 0.08) : 1);
      const tz = Math.max(-280, 44 - absD * (mobile ? 72 : 84));
      const ry =
        absD < 0.15
          ? -13 - d * 18
          : d < 0
            ? Math.min(28, 16 + absD * 5)
            : Math.max(-34, -22 - absD * 5);
      const ty = absD * (mobile ? 6 : 9);
      const opacity = absD > 3.35 ? 0 : Math.max(0.24, 1 - Math.max(0, absD - 1.2) * 0.34);
      const zOrder = Math.round(40 - absD * 10) - (sign > 0 ? 1 : 0);

      el.style.transform = `translate3d(calc(-50% + ${tx.toFixed(1)}px), calc(-50% + ${ty.toFixed(1)}px), ${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(zOrder);
      el.style.pointerEvents = absD > 3.1 ? "none" : "auto";
      el.classList.toggle("is-center", absD < 0.36);
    }
  }, []);

  const snapTo = useCallback(
    (idx: number) => {
      const max = Math.max(0, visibleBooks.length - 1);
      const clamped = Math.max(0, Math.min(max, idx));
      setActiveIdx(clamped);
      trackStateRef.current.target = clamped;

      if (prefersReducedMotion()) {
        trackStateRef.current.pos = clamped;
        applyTransforms(clamped, visibleBooks.length);
      }
    },
    [applyTransforms, visibleBooks.length]
  );

  useEffect(() => {
    const st = trackStateRef.current;
    st.target = safeIdx;
    applyTransforms(st.pos, visibleBooks.length);

    const tick = () => {
      if (!st.dragging) {
        const diff = st.target - st.pos;
        if (Math.abs(diff) > 0.0008) {
          st.pos += diff * 0.13;
          applyTransforms(st.pos, visibleBooks.length);
        } else if (st.pos !== st.target) {
          st.pos = st.target;
          applyTransforms(st.pos, visibleBooks.length);
        }
      }
    };

    gsap.ticker.add(tick);
    const onResize = () => applyTransforms(st.pos, visibleBooks.length);
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", onResize);
    };
  }, [applyTransforms, safeIdx, visibleBooks.length]);

  const changeFilter = (next: "all" | "work" | "org") => {
    setFilter(next);
    setActiveIdx(0);
    trackStateRef.current.pos = 0;
    trackStateRef.current.target = 0;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const st = trackStateRef.current;
    st.dragging = true;
    st.startX = e.clientX;
    st.startY = e.clientY;
    st.startPos = st.pos;
    st.lockedAxis = null;
    st.movedPx = 0;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = trackStateRef.current;
    if (!st.dragging) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    st.movedPx = Math.hypot(dx, dy);

    if (!st.lockedAxis && st.movedPx > 7) {
      st.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
    }
    if (st.lockedAxis !== "x") return;

    const stageW = stageRef.current?.clientWidth || 960;
    const dragUnit = stageW < 680 ? 175 : 235;
    const max = Math.max(0, visibleBooks.length - 1);
    const raw = st.startPos - dx / dragUnit;
    st.pos = Math.max(-0.32, Math.min(max + 0.32, raw));
    applyTransforms(st.pos, visibleBooks.length);
  };

  const finishDrag = () => {
    const st = trackStateRef.current;
    if (!st.dragging) return;
    st.dragging = false;
    if (st.lockedAxis === "x") {
      snapTo(Math.round(st.pos));
    }
  };

  const onStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      snapTo(safeIdx - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      snapTo(safeIdx + 1);
    } else if (e.key === "Enter" && focusedBook) {
      e.preventDefault();
      setOpenBook(focusedBook);
    }
  };

  const onBookClick = (book: ExperienceDossierBook, idx: number) => {
    if (trackStateRef.current.movedPx > 12) return;
    if (idx !== safeIdx) {
      snapTo(idx);
      return;
    }
    setOpenBook(book);
  };

  return (
    <section className="books-band" aria-labelledby="books-band-heading">
      <div className="books-band__head">
        <div>
          <span className="portrait-band__eyebrow">{labels.shelfEyebrow}</span>
          <h2 id="books-band-heading" className="books-band__title">
            {labels.shelfHeading}
          </h2>
          <p className="books-band__sub">{labels.shelfSub}</p>
        </div>

        <div
          className="books-filters"
          role="tablist"
          aria-label={labels.shelfHeading}
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            className={`record-tab ${filter === "all" ? "is-active" : ""}`}
            onClick={() => changeFilter("all")}
          >
            {labels.filterAll}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "work"}
            className={`record-tab ${filter === "work" ? "is-active" : ""}`}
            onClick={() => changeFilter("work")}
          >
            {labels.filterWork}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "org"}
            className={`record-tab ${filter === "org" ? "is-active" : ""}`}
            onClick={() => changeFilter("org")}
          >
            {labels.filterOrg}
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        className="books-stage"
        data-books-stage
        tabIndex={0}
        role="region"
        aria-label={labels.shelfHeading}
        onKeyDown={onStageKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={finishDrag}
      >
        <div className="books-stage__floor" aria-hidden="true" />

        <div className="books-stage__rack">
          {visibleBooks.map((book, idx) => {
            const isSelected = idx === safeIdx;
            return (
              <button
                key={book.id}
                ref={(el) => {
                  bookElsRef.current[idx] = el;
                }}
                type="button"
                className={`book-3d book-3d--${book.tone} ${
                  isSelected ? "is-center" : ""
                }`}
                onClick={() => onBookClick(book, idx)}
                data-cursor={
                  isSelected
                    ? lang === "id"
                      ? "BACA"
                      : "READ"
                    : book.num
                }
                aria-label={`${book.num} ${book.org} · ${book.role}`}
              >
                <span className="book-3d__back" aria-hidden="true" />
                <span className="book-3d__pages" aria-hidden="true" />

                <span className="book-3d__sheet" aria-hidden="true">
                  <span className="book-3d__sheet-head">{book.num}</span>
                  <span className="book-3d__sheet-line" />
                  <span className="book-3d__sheet-line book-3d__sheet-line--short" />
                  <span className="book-3d__sheet-stamp">
                    {book.chapters.length} CH
                  </span>
                </span>

                <span className="book-3d__spine" aria-hidden="true">
                  <span className="book-3d__spine-num">{book.num}</span>
                  <span className="book-3d__spine-title">{book.spineCode}</span>
                </span>

                <span className="book-3d__cover">
                  <span className="book-3d__cover-top">
                    <span className="book-3d__vol">{book.num}</span>
                    <span className="book-3d__cat">{book.categoryLabel}</span>
                  </span>

                  <span className="book-3d__cover-mid">
                    <strong className="book-3d__org">{book.org}</strong>
                    <span className="book-3d__role">{book.role}</span>
                  </span>

                  <span className="book-3d__cover-foot">
                    <span className="book-3d__period">{book.period}</span>
                    <span className="book-3d__badge">{book.scopeBadge}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {focusedBook ? (
        <div className="books-dock">
          <div className="books-dock__controls">
            <button
              type="button"
              className="wheel-step-btn"
              onClick={() => snapTo(safeIdx - 1)}
              disabled={safeIdx <= 0}
              aria-label={labels.prevBook}
            >
              ‹
            </button>

            <div className="books-dock__pills" role="group" aria-label={labels.shelfHeading}>
              {visibleBooks.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  className={`books-dock__pill ${
                    idx === safeIdx ? "is-active" : ""
                  }`}
                  onClick={() => snapTo(idx)}
                  aria-label={`${b.num} ${b.spineCode}`}
                  aria-current={idx === safeIdx ? "true" : undefined}
                >
                  <span>{b.num}</span>
                  <span className="books-dock__pill-code">{b.spineCode}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="wheel-step-btn"
              onClick={() => snapTo(safeIdx + 1)}
              disabled={safeIdx >= visibleBooks.length - 1}
              aria-label={labels.nextBook}
            >
              ›
            </button>
          </div>

          <div className="books-dock__active">
            <div className="books-dock__summary">
              <div className="books-dock__line">
                <span className="work-tag">{focusedBook.num}</span>
                <strong>{focusedBook.org}</strong>
              </div>
              <p>{focusedBook.tldr}</p>
              {focusedBook.skills.length > 0 ? (
                <div className="books-dock__skills">
                  {focusedBook.skills.map((sk) => (
                    <span key={sk} className="stack-pill">
                      <BrandIcon brand={sk} size={13} />
                      <span>{sk}</span>
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <button
              type="button"
              className="btn-fill"
              data-fill
              data-cursor={lang === "id" ? "BACA" : "READ"}
              onClick={() => setOpenBook(focusedBook)}
            >
              <span className="btn-fill__bg" aria-hidden="true" />
              <span>
                {labels.openBookCta} ({focusedBook.num})
              </span>
            </button>
          </div>

          <p className="books-dock__hint">{labels.dragHint}</p>
        </div>
      ) : null}

      <OrgBookReader
        book={openBook}
        books={books}
        lang={lang}
        labels={labels}
        onClose={() => setOpenBook(null)}
        onSelectBook={(next) => {
          const nextInVisible = visibleBooks.findIndex((b) => b.id === next.id);
          if (nextInVisible >= 0) {
            snapTo(nextInVisible);
          } else {
            setFilter("all");
            setActiveIdx(next.index);
            trackStateRef.current.pos = next.index;
            trackStateRef.current.target = next.index;
          }
          setOpenBook(next);
        }}
      />
    </section>
  );
}
