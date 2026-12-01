"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { BrandIcon } from "@/components/BrandIcon";
import { isTouch, prefersReducedMotion } from "@/engine/env";
import { onScroll } from "@/engine/scroll";
import { prefixPath } from "@/data/site";
import type { SiteDictionary } from "@/data/types";

export function SelectedWorkBand({ dict }: { dict: SiteDictionary }) {
  const previewRef = useRef<HTMLDivElement>(null);
  const movedRef = useRef(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const el = previewRef.current;
    if (!el || isTouch() || prefersReducedMotion()) return;
    const xTo = gsap.quickTo(el, "left", { duration: 0.36, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "top", { duration: 0.36, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      movedRef.current = true;
      const lx = e.clientX;
      const ly = e.clientY;
      const clampedX = Math.min(Math.max(lx, 220), window.innerWidth - 220);
      const aboveY = ly < 290 ? ly + 150 : ly - 150;
      xTo(clampedX);
      yTo(aboveY);
      const row = (e.target as HTMLElement | null)?.closest?.<HTMLElement>("[data-work-idx]");
      if (row) {
        const idx = Number(row.dataset.workIdx);
        setHoveredIdx((prev) => (prev === idx ? prev : idx));
      } else {
        setHoveredIdx((prev) => (prev === null ? prev : null));
      }
    };

    const offScroll = onScroll(() => {
      movedRef.current = false;
      setHoveredIdx(null);
    });

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      offScroll();
    };
  }, []);

  const activeProject =
    hoveredIdx !== null ? dict.projects[hoveredIdx] : dict.projects[0];

  return (
    <section id="work" className="band band--paper work-band">
      <div className="band-head">
        <h2 className="band-title" data-split="lines">
          {dict.workHeading}
        </h2>
        <p className="band-meta">{dict.workMeta}</p>
      </div>

      <div className="work-table-head" aria-hidden="true">
        <span>{dict.workColumns.index}</span>
        <span>{dict.workColumns.project}</span>
        <span>{dict.workColumns.role}</span>
        <span>{dict.workColumns.stack}</span>
        <span style={{ textAlign: "right" }}>{dict.workColumns.action}</span>
      </div>

      <div onPointerLeave={() => setHoveredIdx(null)}>
        {dict.projects.map((p, idx) => (
          <Link
            key={p.slug}
            href={prefixPath(dict.lang, `/work/${p.slug}`)}
            className="work-row"
            data-reveal="up"
            data-work-idx={idx}
          >
            <span className="work-row__idx">{p.index}</span>

            <div className="work-row__mobile-thumb">
              <Image
                src={p.poster}
                alt={`${p.title} ${p.subtitle}`}
                width={800}
                height={450}
                sizes="(max-width: 960px) 92vw, 380px"
                className="work-preview__img"
              />
            </div>

            <div className="work-row__title-wrap">
              <div className="work-row__title-line">
                <h3 className="work-row__title">{p.title}</h3>
                {p.badge ? (
                  <span className="work-row__badge">{p.badge}</span>
                ) : null}
              </div>
              <p className="work-row__hook">{p.hook}</p>
              <span className="work-row__period">{p.period}</span>
            </div>

            <div className="work-row__role">
              <strong>{p.role}</strong>
              <span className="work-row__period">{p.subtitle}</span>
            </div>

            <div className="work-row__stack">
              {p.stack.slice(0, 4).map((s) => (
                <span key={s.name} className="stack-pill">
                  {s.key ? <BrandIcon brand={s.key} size={13} /> : null}
                  <span>{s.name}</span>
                </span>
              ))}
            </div>

            <span className="work-row__go" aria-hidden="true">
              ↗
            </span>
          </Link>
        ))}
      </div>

      <div
        ref={previewRef}
        className={`work-preview ${hoveredIdx !== null ? "is-visible" : ""}`}
        aria-hidden="true"
      >
        {hoveredIdx !== null && activeProject ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeProject.poster}
              alt=""
              width={760}
              height={475}
              loading="lazy"
              decoding="async"
              className="work-preview__img"
            />
            <span className="work-preview__cap">{activeProject.mediaLabel}</span>
          </>
        ) : null}
      </div>
    </section>
  );
}
