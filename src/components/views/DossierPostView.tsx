"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { InkSignature } from "@/components/record/InkSignature";
import { FrozenRack } from "@/components/record/BookVolume";
import { DossierGallery } from "@/components/record/DossierGallery";
import styles from "@/components/record/Reader.module.css";
import {
  RELAY_TIMINGS,
  consumeDossierRelay,
  getDossierRelay,
  startDossierRelayBack,
} from "@/components/record/dossierFlight";
import {
  getDossierUiLabels,
  getExperienceDossierBooks,
} from "@/data/dossiers";
import { getDocumentation } from "@/data/documentation";
import { getChapterParagraphs } from "@/data/dossierNarrative";
import { prefixPath } from "@/data/site";
import { cleanup, scrollToTarget, skipNextVeilEnter, startScroll, stopScroll } from "@/engine";
import { prefersReducedMotion } from "@/engine/env";
import type { Lang } from "@/data/types";

const ringRadius = 5.5;
const ringCircumference = 2 * Math.PI * ringRadius;

export function ArrowRollIcon() {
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

export function DossierPostView({
  slug,
  lang,
}: {
  slug: string;
  lang: Lang;
}) {
  const router = useRouter();
  const books = useMemo(() => getExperienceDossierBooks(lang), [lang]);
  const book = books.find((entry) => entry.slug === slug) ?? books[0];
  const labels = useMemo(() => getDossierUiLabels(lang), [lang]);
  const photos = useMemo(() => getDocumentation(lang, book.slug), [book.slug, lang]);
  const paragraphs = useMemo(() => getChapterParagraphs(book, lang), [book, lang]);

  const paperRef = useRef<HTMLElement>(null);
  const tocRailRef = useRef<HTMLElement>(null);
  const mobileRail = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const tocListRef = useRef<HTMLElement>(null);
  const tocHlRef = useRef<HTMLSpanElement>(null);
  const tocLinksRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const closingLockRef = useRef(false);
  const closeTlRef = useRef<gsap.core.Timeline | null>(null);
  const openTlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    return () => {
      closeTlRef.current?.kill();
      closeTlRef.current = null;
      if (closingLockRef.current) startScroll();
    };
  }, []);

  const desktopRing = useRef<SVGCircleElement>(null);
  const mobileRing = useRef<SVGCircleElement>(null);
  const mobilePercent = useRef<HTMLSpanElement>(null);
  const [activeSec, setActiveSec] = useState("sec-tldr");
  const activeSection = useRef("sec-tldr");
  const selectSection = useCallback((id: string) => {
    if (activeSection.current === id) return;
    activeSection.current = id;
    setActiveSec(id);
  }, []);
  const [tocOpen, setTocOpen] = useState(true);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const shelf = prefixPath(lang, "/record");
  const shelfReturnHref = `${shelf}?focus=${book.slug}`;

  useEffect(() => {
    router.prefetch(shelf);
    const pop = () => {
      if (location.pathname === shelf && !getDossierRelay()) startDossierRelayBack(book.slug);
    };
    window.addEventListener("popstate", pop, true);
    return () => window.removeEventListener("popstate", pop, true);
  }, [book.slug, shelf, router]);

  useLayoutEffect(() => {
    const arrived = consumeDossierRelay("in", book.slug);
    if (!arrived) return;
    history.replaceState({ ...history.state, recordOrigin: book.href }, "");
    const paper = paperRef.current;
    const toc = tocRailRef.current;
    const closeBtn = closeBtnRef.current;
    if (!paper) return;
    paper.focus({ preventScroll: true });
    if (prefersReducedMotion()) return;
    const post = paper.closest<HTMLElement>(".dossier-post")!;
    const frozen = post.querySelector<HTMLElement>("[data-frozen-rack]")!;
    post.dataset.relayIn = "true";

    const startY = Math.round(window.innerHeight * 0.92);
    gsap.set(paper, { y: startY, opacity: 1 });
    const waiters = [toc, closeBtn, mobileRail.current].filter(Boolean);
    gsap.set(waiters, { y: 26, autoAlpha: 0 });
    gsap.set(frozen, { opacity: 1, filter: "blur(0px) brightness(1) saturate(1)" });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(paper, { clearProps: "transform,opacity" });
        gsap.set(waiters, { clearProps: "transform,opacity,visibility" });
        post.dataset.relayIn = "false";
      },
    });

    openTlRef.current = tl;
    tl.to(frozen, { opacity: .5, filter: "blur(5px) brightness(.7) saturate(.9)",
      duration: .52, ease: "power2.out", clearProps: "filter,opacity" }, 0);
    tl.to(
      paper,
      {
        y: 0,
        duration: RELAY_TIMINGS.sheetRiseDuration,
        ease: "expo.out",
      },
      0
    );

    if (waiters.length > 0) {
      tl.to(
        waiters,
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.52,
          stagger: 0.04,
          ease: "expo.out",
        },
        RELAY_TIMINGS.railStaggerDelay
      );
    }

    return () => {
      tl.kill();
    };
  }, [book.slug, book.href]);

  const toolsHeading = lang === "id" ? "Perangkat kerja" : "Tools";
  const tocItems = useMemo(() => {
    const list: { id: string; num: string; label: string }[] = [
      { id: "sec-tldr", num: "00", label: labels.tldrLabel },
    ];
    book.chapters.forEach((ch) => {
      list.push({ id: ch.id, num: ch.num, label: ch.title });
    });
    if (photos.length > 0) {
      list.push({
        id: "sec-artifacts",
        num: `0${book.chapters.length + 1}`,
        label:
          lang === "id" ? "Dokumentasi" : "Documentation",
      });
    }
    if (book.projectMedia.length) {
      list.push({ id: "sec-evidence", num: "↗", label: labels.artifactsHeading });
    }
    list.push({
      id: "sec-links",
      num: "↗",
      label: book.links.length ? (lang === "id" ? "Kredit & Bukti" : "Credits") : toolsHeading,
    });
    return list;
  }, [book, labels.tldrLabel, labels.artifactsHeading, photos.length, lang, toolsHeading]);

  useEffect(() => {
    const paper = paperRef.current;
    if (!paper) return;
    const scroller = document.scrollingElement ?? document.documentElement;
    const sections = tocItems.map(({ id }) => ({ id, node: document.getElementById(id), top: 0 }));
    let threshold = 0;
    const updateScrollProgress = () => {
      if (closingLockRef.current) return;
      const y = Math.max(0, window.scrollY);
      const limit = scroller.scrollHeight - scroller.clientHeight;
      const atEnd = limit - y <= 1;
      const progress = atEnd ? 1 : y / limit;
      const offset = String(ringCircumference * (1 - progress));
      desktopRing.current?.setAttribute("stroke-dashoffset", offset);
      mobileRing.current?.setAttribute("stroke-dashoffset", offset);
      const percent = `${Math.round(progress * 100)}%`;
      if (mobilePercent.current && mobilePercent.current.textContent !== percent) {
        mobilePercent.current.textContent = percent;
      }
      const current = atEnd ? sections.at(-1) : sections.findLast((section) => section.top <= y + threshold);
      selectSection(current?.id ?? "sec-tldr");
    };
    const measure = () => {
      const header = document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0;
      const rail = tocRailRef.current;
      if (rail) rail.toggleAttribute("data-lenis-prevent", rail.scrollHeight > rail.clientHeight);
      threshold = Math.max(scroller.clientHeight * 0.34, header + (mobileRail.current?.offsetHeight ?? 0) + 48);
      for (const section of sections) {
        // Layout offsets stay fixed while the sheet slides into view.
        section.top = 0;
        for (let el = section.node; el; el = el.offsetParent as HTMLElement | null) {
          section.top += el.offsetTop;
        }
      }
      updateScrollProgress();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(paper);
    observer.observe(document.body);
    if (tocRailRef.current) observer.observe(tocRailRef.current);
    measure();
    document.fonts.addEventListener("loadingdone", measure);
    paper.addEventListener("load", measure, true);
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
      paper.removeEventListener("load", measure, true);
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
    };
  }, [tocItems, selectSection]);

  // Sliding active highlight pill inside desktop Table of Contents
  useEffect(() => {
    const list = tocListRef.current;
    const hl = tocHlRef.current;
    const activeBtn = tocLinksRef.current[activeSec];
    if (!list || !hl || !activeBtn || !tocOpen) return;

    const listRect = list.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    if (btnRect.height <= 0) return;
    const y = btnRect.top - listRect.top;
    const h = btnRect.height;

    if (prefersReducedMotion()) {
      gsap.set(hl, { y, height: h, opacity: 1 });
    } else {
      gsap.to(hl, {
        y,
        height: h,
        opacity: 1,
        duration: 0.26,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
  }, [activeSec, tocOpen]);

  const handleCloseToShelf = useCallback(() => {
    if (closingLockRef.current) return;
    closingLockRef.current = true;

    const finishNav = () => {
      startDossierRelayBack(book.slug);
      if (history.state?.recordOrigin === book.href) {
        router.back();
        return;
      }
      cleanup();
      skipNextVeilEnter();
      router.replace(shelfReturnHref, { scroll: false });
    };

    const paper = paperRef.current;
    if (!paper || prefersReducedMotion()) {
      finishNav();
      return;
    }

    stopScroll();
    openTlRef.current?.kill();
    paper.dataset.relayOut = "true";
    const post = paper.closest<HTMLElement>(".dossier-post")!;
    const frozen = post.querySelector<HTMLElement>("[data-frozen-rack]")!;
    const waiters = [tocRailRef.current, closeBtnRef.current, mobileRail.current].filter(Boolean);
    // Clip to the portion currently being read so earlier chapters never scroll past on close.
    const rect = paper.getBoundingClientRect();
    const top = Math.max(0, -rect.top);
    const bottom = Math.max(0, rect.bottom - innerHeight);
    paper.style.clipPath = `inset(${top}px 0 ${bottom}px)`;
    closeTlRef.current?.kill();
    const tl = gsap.timeline({
      onComplete: () => {
        closeTlRef.current = null;
        finishNav();
      },
    });
    closeTlRef.current = tl;

    if (waiters.length > 0) {
      tl.to(
        waiters,
        {
          y: 20,
          autoAlpha: 0,
          duration: 0.18,
          ease: "power2.in",
        },
        0
      );
    }

    tl.to(frozen, { opacity: 1, filter: "blur(0px) brightness(1) saturate(1)",
      duration: .47, ease: "power2.out" }, .18);
    tl.to(
      paper,
      {
        y: `+=${innerHeight - Math.max(0, rect.top) + 4}`,
        duration: RELAY_TIMINGS.sheetDropDuration,
        ease: "power2.in",
      },
      0.1
    );
  }, [book.slug, book.href, router, shelfReturnHref]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        const hasModal = document.querySelector(
          '[role="dialog"]:not([hidden]), .cmdk-dialog, .cinema-dialog, .mobile-menu.is-open'
        );
        if (hasModal) return;
        e.preventDefault();
        if (mobileTocOpen) {
          setMobileTocOpen(false);
          mobileRail.current?.querySelector("button")?.focus({ preventScroll: true });
          return;
        }
        handleCloseToShelf();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleCloseToShelf, mobileTocOpen]);

  const jumpToSection = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    const toolbar = mobileRail.current?.offsetHeight ? 62 : 0;
    const header = document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 80;
    scrollToTarget(Math.max(0, scrollY + target.getBoundingClientRect().top - header - toolbar - 24));
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    selectSection(id);
    setMobileTocOpen(false);
  };

  const prevIdx = (book.index - 1 + books.length) % books.length;
  const nextIdx = (book.index + 1) % books.length;
  const prevBook = books[prevIdx];
  const nextBook = books[nextIdx];

  const activeTocLabel =
    tocItems.find((t) => t.id === activeSec)?.label || labels.tldrLabel;

  return (
    <div className={`dossier-post ${styles.reader}`} data-relay-in="false">
      <FrozenRack books={books} index={book.index} />

      <div className={`dossier-mobile-toc ${styles.toolbar}`} ref={mobileRail}>
        <div className="dossier-mobile-toc__bar">
          <button
            type="button"
            className="dossier-mobile-toc__btn"
            aria-expanded={mobileTocOpen}
            onClick={() => setMobileTocOpen((v) => !v)}
          >
            <span className="dossier-toc-ring" aria-hidden="true">
              <svg viewBox="0 0 14 14">
                <circle
                  className="dossier-toc-ring__track"
                  cx="7"
                  cy="7"
                  r={ringRadius}
                />
                <circle
                  ref={mobileRing}
                  className="dossier-toc-ring__bar"
                  cx="7"
                  cy="7"
                  r={ringRadius}
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringCircumference}
                />
              </svg>
            </span>
            <span className="dossier-mobile-toc__curr">{activeTocLabel}</span>
            <span ref={mobilePercent} className="dossier-mobile-toc__pct">0%</span>
          </button>

          <button
            type="button"
            className="dossier-close-square dossier-close-square--mobile"
            onClick={handleCloseToShelf}
            aria-label={labels.closeReader}
          >
            ×
          </button>
        </div>

        {mobileTocOpen ? (
          <nav
            className="dossier-mobile-toc__menu"
            data-lenis-prevent
            aria-label={labels.tocHeading}
          >
            {tocItems.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-current={activeSec === item.id ? "location" : undefined}
                className={`dossier-toc__link ${
                  activeSec === item.id ? "is-active" : ""
                }`}
                onClick={() => jumpToSection(item.id)}
              >
                <span className="dossier-toc__bullet" aria-hidden="true">
                  •
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        ) : null}
      </div>

      <div className={`dossier-post__grid ${styles.grid}`}>
        <aside
          ref={tocRailRef}
          className="dossier-rail"
          data-dossier-toc
          aria-label={labels.tocHeading}
        >
          <div className={`dossier-toc-card ${tocOpen ? "is-open" : ""}`}>
            <div className="dossier-toc-card__head">
              <span className="dossier-toc-card__head-left">
                <span className="dossier-toc-ring" aria-hidden="true">
                  <svg viewBox="0 0 14 14">
                    <circle
                      className="dossier-toc-ring__track"
                      cx="7"
                      cy="7"
                      r={ringRadius}
                    />
                    <circle
                      ref={desktopRing}
                      className="dossier-toc-ring__bar"
                      cx="7"
                      cy="7"
                      r={ringRadius}
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringCircumference}
                    />
                  </svg>
                </span>
                <span>{labels.tocHeading}</span>
              </span>

              <button
                type="button"
                className="dossier-toc-card__chev"
                data-toc-toggle
                aria-expanded={tocOpen}
                aria-controls="dossier-toc-body"
                aria-label={
                  tocOpen
                    ? lang === "id"
                      ? "Lipat daftar isi"
                      : "Collapse table of contents"
                    : lang === "id"
                    ? "Buka daftar isi"
                    : "Expand table of contents"
                }
                onClick={() => setTocOpen((v) => !v)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="13"
                  height="13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </div>

            <div
              id="dossier-toc-body"
              className="dossier-toc-card__body"
              inert={!tocOpen}
            >
              <div className="dossier-toc-card__clip">
                <nav ref={tocListRef} className="dossier-toc-card__list">
                  <span
                    ref={tocHlRef}
                    className="dossier-toc__hl"
                    aria-hidden="true"
                  />
                  {tocItems.map((item) => (
                    <button
                      key={item.id}
                      ref={(el) => {
                        tocLinksRef.current[item.id] = el;
                      }}
                      type="button"
                      aria-current={activeSec === item.id ? "location" : undefined}
                      tabIndex={tocOpen ? 0 : -1}
                      className={`dossier-toc__link ${
                        activeSec === item.id ? "is-active" : ""
                      }`}
                      onClick={() => jumpToSection(item.id)}
                    >
                      <span className="dossier-toc__bullet" aria-hidden="true">
                        •
                      </span>
                      <span>{item.label}</span>
                    </button>
                  ))}
                </nav>
              </div>
            </div>
          </div>
        </aside>

        <div className="dossier-sheet-wrap">
          <article
            ref={paperRef}
            tabIndex={-1}
            aria-labelledby="dossier-sheet-title"
            data-dossier-paper
            className={`dossier-sheet dossier-sheet--${book.tone}`}
          >
            <header className="dossier-sheet__head">
              <h1 id="dossier-sheet-title" className="dossier-sheet__title">
                {book.org}
              </h1>
              <p className={`dossier-sheet__timestamp ${styles.timestamp}`}>{book.role} · {book.period}</p>
            </header>

            <section id="sec-tldr" className="dossier-tldr">
              <span className="dossier-tldr__label">{labels.tldrLabel}</span>
              <p className={`dossier-tldr__body ${styles.body}`}>{book.tldr}</p>
            </section>

            <div className="dossier-chapters">
              {book.chapters.map((ch) => (
                <section key={ch.id} id={ch.id} className="dossier-chapter">
                  <p className="dossier-chapter__meta">
                    <span>{ch.num}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ch.period}</span>
                    {ch.statusLabel ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{ch.statusLabel}</span>
                      </>
                    ) : null}
                  </p>

                  <h2 className="dossier-chapter__title">{ch.title}</h2>
                  {paragraphs[ch.id].map(({ text, link }) => (
                    <Fragment key={text}>
                      <p className={`dossier-chapter__body ${styles.body}`}>{text}</p>
                      {link && (link.external ? (
                        <a href={link.href} target="_blank" rel="noopener noreferrer" className="dossier-inline-route">
                          <span>{link.label}</span>
                          <ArrowRollIcon />
                        </a>
                      ) : (
                        <Link href={link.href} className="dossier-inline-route">
                          <span>{link.label}</span>
                          <ArrowRollIcon />
                        </Link>
                      ))}
                    </Fragment>
                  ))}
                </section>
              ))}
            </div>

            {photos.length > 0 && <DossierGallery photos={photos} lang={lang} />}
            {book.projectMedia.length > 0 ? (
              <section id="sec-evidence" className="dossier-artifacts">
                <h2 className="dossier-sec-heading">
                  {labels.artifactsHeading}
                </h2>
                <div className={`dossier-artifacts__grid ${styles.projects}`}>
                  {book.projectMedia.map((media) => {
                    const cardInner = (
                      <>
                        <span className="dossier-artifact__label">
                          <span>{media.tag}</span>
                          <ArrowRollIcon />
                        </span>
                        <div className="dossier-artifact__media">
                          <Image
                            src={media.poster}
                            alt={media.title}
                            width={720}
                            height={420}
                            sizes="(max-width: 760px) 90vw, 380px"
                            className="dossier-artifact__img"
                          />
                        </div>
                        <div className="dossier-artifact__meta">
                          <strong>{media.title}</strong>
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
              <h2 className="dossier-sec-heading">{book.links.length ? labels.linksHeading : toolsHeading}</h2>
              <p className="dossier-sheet__stack-line">
                {[book.scopeBadge, ...book.skills].join(" · ")}
              </p>
              {book.links.length > 0 && <div className="dossier-credits__list">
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
              </div>}

              <div className="dossier-signoff">
                <p className="dossier-signoff__word">{labels.signoffWord}</p>
                <InkSignature key={book.id} lang={lang} autoPlay />
                <p className="dossier-signoff__role">{labels.signoffRole}</p>
              </div>
            </section>

            <footer className="dossier-pager">
              <Link href={prevBook.href} className="dossier-pager__btn">
                <span className="dossier-pager__dir">
                  ← {prevBook.num} · {labels.prevBook}
                </span>
                <strong>{prevBook.org}</strong>
              </Link>

              <Link
                href={nextBook.href}
                className="dossier-pager__btn dossier-pager__btn--next"
              >
                <span className="dossier-pager__dir">
                  {labels.nextBook} · {nextBook.num} →
                </span>
                <strong>{nextBook.org}</strong>
              </Link>
            </footer>
          </article>

          <div className={`dossier-close-rail ${styles.closeRail}`}>
            <button
              ref={closeBtnRef}
              type="button"
              data-dossier-close
              className="dossier-close-square"
              onClick={handleCloseToShelf}
              aria-label={labels.closeReader}
              title={`${labels.closeReader} (Esc)`}
            >
              ×
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
