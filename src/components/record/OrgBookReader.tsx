"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { startScroll, stopScroll } from "@/engine";
import { InkSignature } from "./InkSignature";
import type {
  DossierUiLabels,
  ExperienceDossierBook,
} from "@/data/dossiers";
import type { Lang } from "@/data/types";

function ArrowRollIcon() {
  return (
    <span className="arrow-roll" aria-hidden="true">
      <span className="arrow-roll__icon arrow-roll__curr">
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M18.25 15.25V5.75M18.25 5.75H8.75M18.25 5.75L6 18"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="arrow-roll__icon arrow-roll__next">
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M18.25 15.25V5.75M18.25 5.75H8.75M18.25 5.75L6 18"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </span>
  );
}

export function OrgBookReader({
  book,
  books,
  lang,
  labels,
  onClose,
  onSelectBook,
}: {
  book: ExperienceDossierBook | null;
  books: ExperienceDossierBook[];
  lang: Lang;
  labels: DossierUiLabels;
  onClose: () => void;
  onSelectBook: (next: ExperienceDossierBook) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [progress, setProgress] = useState(0);
  const [activeSec, setActiveSec] = useState("sec-tldr");
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const tocItems = useMemo(() => {
    if (!book) return [];
    const list: { id: string; num: string; label: string }[] = [
      { id: "sec-tldr", num: "00", label: labels.tldrLabel },
    ];
    book.chapters.forEach((ch) => {
      list.push({ id: ch.id, num: ch.num, label: ch.title });
    });
    if (book.documentationMedia.length > 0) {
      list.push({
        id: "sec-artifacts",
        num: `0${book.chapters.length + 1}`,
        label:
          lang === "id" ? "Dokumentasi & Artefak" : "Verified Documentation",
      });
    }
    list.push({
      id: "sec-links",
      num: "↗",
      label: lang === "id" ? "Tautan & Tanda Tangan" : "Links & Sign-off",
    });
    return list;
  }, [book, labels.tldrLabel, lang]);

  useEffect(() => {
    if (!book) return;
    stopScroll();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const scroller = scrollerRef.current;
    if (scroller) scroller.scrollTop = 0;

    const rafFocus = requestAnimationFrame(() => {
      setProgress(0);
      setActiveSec("sec-tldr");
      setMobileTocOpen(false);
      closeBtnRef.current?.focus();
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(rafFocus);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      startScroll();
    };
  }, [book, onClose]);

  if (!book) return null;

  const handleScroll = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const max = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
    const pct = Math.max(0, Math.min(1, scroller.scrollTop / max));
    setProgress(pct);

    const scrollerTop = scroller.getBoundingClientRect().top;
    let current = tocItems[0]?.id || "sec-tldr";
    for (const item of tocItems) {
      const el = scroller.querySelector<HTMLElement>(`#${item.id}`);
      if (!el) continue;
      const offset = el.getBoundingClientRect().top - scrollerTop;
      if (offset <= 170) {
        current = item.id;
      }
    }
    setActiveSec(current);
  };

  const jumpToSection = (id: string) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const target = scroller.querySelector<HTMLElement>(`#${id}`);
    if (!target) return;
    const top =
      target.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop -
      84;
    scroller.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    setActiveSec(id);
    setMobileTocOpen(false);
  };

  const prevIdx = (book.index - 1 + books.length) % books.length;
  const nextIdx = (book.index + 1) % books.length;
  const prevBook = books[prevIdx];
  const nextBook = books[nextIdx];

  const ringCircumference = 2 * Math.PI * 10;
  const ringOffset = ringCircumference * (1 - progress);
  const activeTocLabel =
    tocItems.find((t) => t.id === activeSec)?.label || labels.tldrLabel;

  const modalContent = (
    <div
      className="dossier-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-sheet-title"
      data-lenis-prevent
    >
      <div
        className="dossier-overlay__backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={scrollerRef}
        className="dossier-scroller"
        onScroll={handleScroll}
        data-lenis-prevent
      >
        <div className="dossier-topbar">
          <div className="dossier-topbar__meta">
            <span className="dossier-vol-pill">
              {book.num} / 0{books.length}
            </span>
            <span className="dossier-cat-pill">{book.categoryLabel}</span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="dossier-close-btn"
            onClick={onClose}
          >
            <span>{labels.closeReader}</span>
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div className="dossier-mobile-toc">
          <button
            type="button"
            className="dossier-mobile-toc__btn"
            aria-expanded={mobileTocOpen}
            onClick={() => setMobileTocOpen((v) => !v)}
          >
            <span className="dossier-toc-ring" aria-hidden="true">
              <svg viewBox="0 0 26 26">
                <circle
                  className="dossier-toc-ring__track"
                  cx="13"
                  cy="13"
                  r="10"
                />
                <circle
                  className="dossier-toc-ring__bar"
                  cx="13"
                  cy="13"
                  r="10"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
            </span>
            <span className="dossier-mobile-toc__curr">{activeTocLabel}</span>
            <span className="dossier-mobile-toc__pct">
              {Math.round(progress * 100)}%
            </span>
          </button>

          {mobileTocOpen ? (
            <nav
              className="dossier-mobile-toc__menu"
              aria-label={labels.tocHeading}
            >
              {tocItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`dossier-toc__link ${
                    activeSec === item.id ? "is-active" : ""
                  }`}
                  onClick={() => jumpToSection(item.id)}
                >
                  <span className="dossier-toc__num">{item.num}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          ) : null}
        </div>

        <div className="dossier-layout">
          <aside className="dossier-rail" aria-label={labels.tocHeading}>
            <div className="dossier-toc-card">
              <div className="dossier-toc-card__head">
                <span>{labels.tocHeading}</span>
                <span className="dossier-toc-card__progress">
                  <span className="dossier-toc-ring" aria-hidden="true">
                    <svg viewBox="0 0 26 26">
                      <circle
                        className="dossier-toc-ring__track"
                        cx="13"
                        cy="13"
                        r="10"
                      />
                      <circle
                        className="dossier-toc-ring__bar"
                        cx="13"
                        cy="13"
                        r="10"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringOffset}
                      />
                    </svg>
                  </span>
                  <span>{Math.round(progress * 100)}%</span>
                </span>
              </div>

              <nav className="dossier-toc-card__list">
                {tocItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`dossier-toc__link ${
                      activeSec === item.id ? "is-active" : ""
                    }`}
                    onClick={() => jumpToSection(item.id)}
                  >
                    <span className="dossier-toc__num">{item.num}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          <article className={`dossier-sheet dossier-sheet--${book.tone}`}>
            <header className="dossier-sheet__head">
              <div className="dossier-sheet__eyebrow">
                <span>
                  {book.num} · {book.spineCode}
                </span>
                <span>{book.period}</span>
              </div>

              <h2 id="dossier-sheet-title" className="dossier-sheet__title">
                {book.org}
              </h2>
              <p className="dossier-sheet__role">
                {book.role} · <span className="work-tag">{book.scopeBadge}</span>
              </p>

              {book.skills.length > 0 ? (
                <div className="work-row__stack dossier-sheet__skills">
                  {book.skills.map((sk) => (
                    <span key={sk} className="stack-pill">
                      <BrandIcon brand={sk} size={14} />
                      <span>{sk}</span>
                    </span>
                  ))}
                </div>
              ) : null}
            </header>

            <section id="sec-tldr" className="dossier-tldr">
              <span className="dossier-tldr__label">{labels.tldrLabel}</span>
              <p className="dossier-tldr__body">{book.tldr}</p>
            </section>

            {book.guardrailNote ? (
              <div className="dossier-guardrail">
                <span>{labels.guardrailHeading}</span>
                <p>{book.guardrailNote}</p>
              </div>
            ) : null}

            <div className="dossier-chapters">
              {book.chapters.map((ch) => (
                <section key={ch.id} id={ch.id} className="dossier-chapter">
                  <div className="dossier-chapter__top">
                    <span className="dossier-chapter__num">{ch.num}</span>
                    <div className="dossier-chapter__chips">
                      {ch.statusLabel ? (
                        <span
                          className={`status-chip status-chip--${
                            ch.status || "executed"
                          }`}
                        >
                          {ch.statusLabel}
                        </span>
                      ) : null}
                      <span className="dossier-chapter__period">
                        {ch.period}
                      </span>
                    </div>
                  </div>

                  <h3 className="dossier-chapter__title">{ch.title}</h3>
                  <p className="dossier-chapter__body">{ch.body}</p>

                  {ch.routeHref && ch.routeLabel ? (
                    <Link
                      href={ch.routeHref}
                      onClick={onClose}
                      className="dossier-inline-route"
                    >
                      <span>{ch.routeLabel}</span>
                      <ArrowRollIcon />
                    </Link>
                  ) : null}
                </section>
              ))}
            </div>

            {book.documentationMedia.length > 0 ? (
              <section id="sec-artifacts" className="dossier-artifacts">
                <h3 className="dossier-sec-heading">
                  {labels.artifactsHeading}
                </h3>
                <div className="dossier-artifacts__grid">
                  {book.documentationMedia.map((media) => {
                    const cardInner = (
                      <>
                        <div className="dossier-artifact__media">
                          <Image
                            src={media.poster}
                            alt={media.title}
                            width={720}
                            height={420}
                            sizes="(max-width: 760px) 90vw, 420px"
                            className="dossier-artifact__img"
                          />
                          <span className="dossier-artifact__tag">
                            {media.tag}
                          </span>
                        </div>
                        <div className="dossier-artifact__meta">
                          <div className="dossier-artifact__title-row">
                            <strong>{media.title}</strong>
                            <ArrowRollIcon />
                          </div>
                          <p>{media.caption}</p>
                        </div>
                      </>
                    );

                    return media.external ? (
                      <a
                        key={media.id}
                        href={media.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dossier-artifact"
                      >
                        {cardInner}
                      </a>
                    ) : (
                      <Link
                        key={media.id}
                        href={media.href}
                        onClick={onClose}
                        className="dossier-artifact"
                      >
                        {cardInner}
                      </Link>
                    );
                  })}
                </div>
              </section>
            ) : null}

            <section id="sec-links" className="dossier-credits">
              <h3 className="dossier-sec-heading">{labels.linksHeading}</h3>
              <div className="dossier-credits__list">
                {book.links.map((lk) =>
                  lk.external ? (
                    <a
                      key={lk.href + lk.label}
                      href={lk.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dossier-credit-row"
                    >
                      <div className="dossier-credit-row__text">
                        <strong>{lk.label}</strong>
                        <span>{lk.meta}</span>
                      </div>
                      <ArrowRollIcon />
                    </a>
                  ) : (
                    <Link
                      key={lk.href + lk.label}
                      href={lk.href}
                      onClick={onClose}
                      className="dossier-credit-row"
                    >
                      <div className="dossier-credit-row__text">
                        <strong>{lk.label}</strong>
                        <span>{lk.meta}</span>
                      </div>
                      <ArrowRollIcon />
                    </Link>
                  )
                )}
              </div>

              <div className="dossier-signoff">
                <p className="dossier-signoff__word">{labels.signoffWord}</p>
                <InkSignature key={book.id} lang={lang} autoPlay />
                <p className="dossier-signoff__role">{labels.signoffRole}</p>
              </div>
            </section>

            <footer className="dossier-pager">
              <button
                type="button"
                className="dossier-pager__btn"
                onClick={() => onSelectBook(prevBook)}
              >
                <span className="dossier-pager__dir">
                  ← {prevBook.num} · {labels.prevBook}
                </span>
                <strong>{prevBook.spineCode}</strong>
              </button>

              <button
                type="button"
                className="dossier-pager__btn dossier-pager__btn--next"
                onClick={() => onSelectBook(nextBook)}
              >
                <span className="dossier-pager__dir">
                  {labels.nextBook} · {nextBook.num} →
                </span>
                <strong>{nextBook.spineCode}</strong>
              </button>
            </footer>
          </article>
        </div>
      </div>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(modalContent, document.body);
}
