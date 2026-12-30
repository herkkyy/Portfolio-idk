import Image from "next/image";
import { memo, useLayoutEffect, useRef } from "react";
import type { ExperienceDossierBook } from "@/data/dossiers";
import { prefersReducedMotion } from "@/engine/env";
import styles from "./Shelf.module.css";

type ShelfPose = {
  position: number;
  spread: number;
  hover?: number[];
  entrance?: number;
};

export function arrangeRack(rack: HTMLElement, { position, spread, hover, entrance }: ShelfPose) {
  const height = rack.firstElementChild?.clientHeight || 1;
  const mobile = rack.clientWidth < 680;
  const camera = rack.clientHeight / (2 * Math.tan(Math.PI / 12));
  const spacing = height * .54;
  // Keep the adjacent hit targets still when focus opens the center sleeve instantly.
  const reduced = prefersReducedMotion();
  const push = (mobile ? .18 : .30) + (reduced ? 0 : .17 * spread);
  const remaining = (delay: number, seconds: number) => {
    if (entrance === undefined || entrance >= seconds + delay) return 0;
    return 2 ** (-10 * Math.max(0, entrance - delay) / seconds);
  };

  for (let index = 0; index < rack.children.length; index++) {
    const book = rack.children[index] as HTMLElement;
    const distance = index - position;
    const abs = Math.abs(distance);
    const focus = Math.max(0, 1 - abs / .9);
    const center = focus * focus * (3 - 2 * focus);
    const lift = reduced ? 0 : (hover?.[index] ?? 0) * (1 - center);
    const side = Math.sign(distance) * (1 - center);
    const x = spacing * (distance + 1.4 * remaining(0, 2.2)) + side * push * height;
    const y = (1.7 * remaining(abs * .05, 1.8) - lift * .05) * height;
    const z = height * (.36 * center + lift * .05);
    // A common vanishing point keeps both banks readable while they turn through the centre.
    const yaw = (68 - Math.atan2(x, camera) * 180 / Math.PI) * (1 - center) - 5.73 * lift;
    const scale = 1 + .15 * center;
    const opacity = Math.min(1, Math.max(0, (4.6 - abs) * .67));
    book.style.transform = `translate(-50%, -50%) perspective(${camera}px) translate3d(${x}px,${y}px,${z}px) rotateY(${yaw}deg) scale(${scale})`;
    book.style.zIndex = String(Math.round(500 - abs * 100));
    book.style.opacity = String(opacity);
    book.style.pointerEvents = opacity <= .12 ? "none" : "auto";
    book.style.setProperty("--peek", String(spread * center));
    book.style.setProperty("--hover", String(hover?.[index] ?? 0));
    book.style.setProperty("--lift", String(lift));
  }
}

export const BookVolume = memo(function BookVolume({ book }: { book: ExperienceDossierBook }) {
  const title = book.org.replace(/,? Telkom University$/, "").replace(/ \([^)]+\)$/, "");
  const period = book.period.split(/ · | \(/, 1)[0].replace(/ (?:to|s\.d\.) /, "–");

  return (
    <>
      <span className="book-3d__shadow" aria-hidden="true" />
      <span className="book-3d__tab" aria-hidden="true" style={{
        backgroundColor: book.tabAccent, left: `${18 + ((book.index * 17) % 52)}%`,
      }} />
      <span className="book-3d__back" aria-hidden="true" />
      <span className="book-3d__pages" aria-hidden="true" />
      <span className="book-3d__subsheet" aria-hidden="true" />
      <span className="book-3d__sheet" data-book-sheet={book.slug} aria-hidden="true">
        <span className="book-3d__sheet-top">
          <span>RECORD · {book.spineCode}</span>
          <span>{book.num}</span>
        </span>
        <strong className="book-3d__sheet-title">{book.org}</strong>
        <span className="book-3d__sheet-rule" />
        <span className="book-3d__sheet-tldr">{book.tldr}</span>
        <span className="book-3d__sheet-chapters">
          {book.excerptLines.slice(0, 2).map((line) => (
            <span key={line} className="book-3d__sheet-row">{line}</span>
          ))}
        </span>
      </span>
      <span className="book-3d__spine" aria-hidden="true">
        <span className="book-3d__spine-num">{book.num}</span>
        <span className="book-3d__spine-title">{book.spineCode}</span>
      </span>
      <span className={`book-3d__cover ${styles.cover}`} aria-hidden="true">
        <span className={styles.edition}>Record:: {book.num}</span>
        <strong className={styles.title}>{title}</strong>
        <span className={styles.emblem} data-record-emblem={book.slug.startsWith("eisd-") ? "eisd" : book.slug}>
          <Image src={book.emblemSrc} alt="" width={384} height={384} loading="eager" unoptimized draggable={false} />
        </span>
        <span className={styles.imprint}>
          <span>{book.categoryLabel}</span>
          <span>{period}</span>
        </span>
      </span>
    </>
  );
});

export const FrozenRack = memo(function FrozenRack({
  books, index,
}: { books: ExperienceDossierBook[]; index: number }) {
  const rack = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = rack.current;
    if (!el) return;
    const place = () => arrangeRack(el, { position: index, spread: 1 });
    place();
    const observer = new ResizeObserver(place);
    observer.observe(el);
    return () => observer.disconnect();
  }, [index]);

  return (
    <div className={`${styles.shelf} ${styles.frozen}`} data-frozen-rack aria-hidden="true" inert>
      <div className={`books-stage__rack ${styles.rack}`} ref={rack}>
        {books.map((book) => (
          <span
            key={book.slug}
            className={`book-3d book-3d--${book.tone} ${styles.book}`}
            data-open={index === book.index || undefined}
          >
            <BookVolume book={book} />
          </span>
        ))}
      </div>
    </div>
  );
});
