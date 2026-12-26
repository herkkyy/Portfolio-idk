import Image from "next/image";
import { memo, useLayoutEffect, useRef } from "react";
import type { ExperienceDossierBook } from "@/data/dossiers";
import styles from "./Shelf.module.css";

export function arrangeRack(
  rack: HTMLElement,
  position: number,
  spread: number,
  lift = 0
) {
  const width = rack.clientWidth;
  const mobile = width < 680;
  const spacing = mobile ? Math.min(168, width * 0.45) : Math.min(242, width * 0.215 + 36);

  for (let index = 0; index < rack.children.length; index++) {
    const book = rack.children[index] as HTMLElement;
    const distance = index - position;
    const abs = Math.abs(distance);
    const center = Math.exp(-3.5 * distance * distance);
    const side = Math.tanh(distance * 1.42);
    const gap = (distance > 0 ? (mobile ? 38 : 74) : (mobile ? 12 : 20)) * spread;
    const x = spacing * distance * (1 - 0.19 * Math.tanh(abs * 0.4)) + gap * side * (1 - center);
    const y = (mobile ? 4 : 7) * abs + center * lift;
    const z = 64 - Math.min(365, abs * (mobile ? 72 : 88));
    const yaw = -6 * center - side * 63;
    const scale = 0.96 + 0.19 * center - 0.1 * (1 - Math.exp(-0.35 * abs));
    const opacity = Math.min(1, Math.max(0, (4.2 - abs) * 0.4));
    book.style.transform = `translate3d(calc(-50% + ${x}px),calc(-50% + ${y}px),0) perspective(1500px) translateZ(${z}px) rotateY(${yaw}deg) scale(${scale})`;
    book.style.zIndex = String(Math.round(500 - abs * 100));
    book.style.opacity = String(opacity);
    book.style.pointerEvents = opacity <= 0.12 ? "none" : "auto";
  }
}

export const BookVolume = memo(function BookVolume({ book }: { book: ExperienceDossierBook }) {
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
        <span className={styles.emblem} data-record-emblem={book.slug.startsWith("eisd-") ? "eisd" : book.slug}>
          <Image src={book.emblemSrc} alt="" width={384} height={384} loading="eager" unoptimized draggable={false} />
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
    const place = () => arrangeRack(el, index, 1);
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
