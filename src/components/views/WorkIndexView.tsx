"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { BrandIcon } from "@/components/BrandIcon";
import { ViewportVideo } from "@/components/ViewportVideo";
import { prefersReducedMotion } from "@/engine/env";
import { getDictionary, prefixPath } from "@/data/site";
import type { BrandKey, Lang } from "@/data/types";

type ViewMode = "wheel" | "grid" | "list";

interface WorkEntry {
  index: string;
  title: string;
  subtitle: string;
  role: string;
  line: string;
  tags: [string, string];
  year: string;
  href: string;
  cta: string;
  poster: string;
  video?: string;
  emblem: BrandKey;
}

const SLOTS = [-2, -1, 0, 1, 2] as const;

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function WorkIndexView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const [mode, setMode] = useState<ViewMode>("wheel");
  const [activeIdx, setActiveIdx] = useState(0);
  const [baseRound, setBaseRound] = useState(0);

  const items: WorkEntry[] = useMemo(
    () => [
      ...dict.projects.map((p) => ({
        index: p.index,
        title: p.title,
        subtitle: p.subtitle,
        role: p.role,
        line: p.cardLine,
        tags: p.cardTags,
        year: p.yearShort,
        href: prefixPath(lang, `/work/${p.slug}`),
        cta: dict.workView.openCase,
        poster: p.poster,
        video: p.video,
        emblem: p.emblemBrand,
      })),
      {
        index: "04",
        title: dict.pitch.title,
        subtitle: dict.pitch.badge,
        role: dict.pitch.format,
        line: dict.pitch.cardLine,
        tags: dict.pitch.cardTags,
        year: dict.pitch.yearShort,
        href: prefixPath(lang, "/work/careercode"),
        cta: dict.workView.openPitch,
        poster: dict.pitch.slides[0].src,
        video: undefined,
        emblem: "figma" as BrandKey,
      },
    ],
    [dict.pitch, dict.projects, dict.workView.openCase, dict.workView.openPitch, lang]
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const leftRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rightRefs = useRef<(HTMLDivElement | null)[]>([]);

  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const velRef = useRef(0);
  const snapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeIdxRef = useRef(0);
  const baseRoundRef = useRef(0);

  const stepBy = useCallback((delta: number) => {
    targetRef.current = Math.round(targetRef.current) + delta;
  }, []);

  useEffect(() => {
    if (mode !== "wheel") return;
    const stage = stageRef.current;
    if (!stage) return;

    const total = items.length;
    const reduced = prefersReducedMotion();

    const layoutSlots = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const compact = vw <= 900;

      const cur = reduced ? Math.round(targetRef.current) : currentRef.current;
      const baseInt = Math.round(cur);
      const frac = cur - baseInt;
      const vel = reduced ? 0 : velRef.current;

      const nextActive = mod(baseInt, total);
      if (nextActive !== activeIdxRef.current) {
        activeIdxRef.current = nextActive;
        setActiveIdx(nextActive);
      }
      if (baseInt !== baseRoundRef.current) {
        baseRoundRef.current = baseInt;
        setBaseRound(baseInt);
      }

      const rLeft = Math.max(360, Math.min(vh * 0.64, 560));
      const rRight = Math.max(320, Math.min(vh * 0.56, 480));

      SLOTS.forEach((slotOffset, slotIdx) => {
        const rel = slotOffset - frac;
        const leftEl = leftRefs.current[slotIdx];
        const rightEl = rightRefs.current[slotIdx];

        if (compact) {
          if (leftEl) {
            const x = rel * Math.min(vw * 0.86, 360);
            const scale = Math.max(0.84, 1 - Math.abs(rel) * 0.14);
            const op = Math.abs(rel) > 1.35 ? 0 : 1 - Math.abs(rel) * 0.45;
            leftEl.style.transform = `translate3d(calc(-50% + ${x.toFixed(
              1
            )}px), -50%, 0) scale(${scale.toFixed(3)})`;
            leftEl.style.opacity = op.toFixed(3);
            leftEl.style.zIndex = String(20 - Math.round(Math.abs(rel) * 5));
          }
          if (rightEl) {
            rightEl.style.opacity = slotOffset === 0 ? "1" : "0";
            rightEl.style.transform = "translate3d(-50%, -50%, 0)";
          }
          return;
        }

        const angL = rel * 0.68;
        const lx = (Math.cos(angL) - 1) * rLeft * 0.72;
        const ly = Math.sin(angL) * rLeft;
        const lRot = -rel * 24 + Math.max(-7, Math.min(7, vel * -28));
        const lScale = Math.max(0.72, 1 - Math.abs(rel) * 0.14);
        const lOp = Math.abs(rel) > 1.85 ? 0 : Math.max(0, 1 - Math.abs(rel) * 0.28);

        if (leftEl) {
          leftEl.style.transform = `translate3d(${lx.toFixed(1)}px, calc(-50% + ${ly.toFixed(
            1
          )}px), 0) rotate(${lRot.toFixed(2)}deg) scale(${lScale.toFixed(3)})`;
          leftEl.style.opacity = lOp.toFixed(3);
          leftEl.style.zIndex = String(30 - Math.round(Math.abs(rel) * 8));
        }

        const angR = rel * 0.68;
        const rx = (1 - Math.cos(angR)) * rRight * 0.78;
        const ry = -Math.sin(angR) * rRight;
        const rRot = rel * 32 + Math.max(-9, Math.min(9, vel * 32));
        const rScale = Math.max(0.68, 1 - Math.abs(rel) * 0.16);
        const rOp = Math.abs(rel) > 1.85 ? 0 : Math.max(0, 1 - Math.abs(rel) * 0.26);

        if (rightEl) {
          rightEl.style.transform = `translate3d(${rx.toFixed(1)}px, calc(-50% + ${ry.toFixed(
            1
          )}px), 0) rotate(${rRot.toFixed(2)}deg) scale(${rScale.toFixed(3)})`;
          rightEl.style.opacity = rOp.toFixed(3);
          rightEl.style.zIndex = String(30 - Math.round(Math.abs(rel) * 8));
        }
      });
    };

    const tick = () => {
      const prev = currentRef.current;
      currentRef.current += (targetRef.current - currentRef.current) * 0.105;
      velRef.current = currentRef.current - prev;
      layoutSlots();
    };

    gsap.ticker.add(tick);
    layoutSlots();

    const scheduleSnap = () => {
      if (snapTimer.current) clearTimeout(snapTimer.current);
      snapTimer.current = setTimeout(() => {
        targetRef.current = Math.round(targetRef.current);
      }, 180);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const step = Math.max(-0.55, Math.min(0.55, raw * 0.0024));
      targetRef.current += step;
      scheduleSnap();
    };

    let dragging = false;
    let dragStart = 0;
    let dragBase = 0;

    const onDown = (e: PointerEvent) => {
      if ((e.target as Element | null)?.closest("a, button")) return;
      dragging = true;
      dragStart = window.innerWidth <= 900 ? e.clientX : e.clientY;
      dragBase = targetRef.current;
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const pos = window.innerWidth <= 900 ? e.clientX : e.clientY;
      const delta = dragStart - pos;
      targetRef.current = dragBase + delta / 230;
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      targetRef.current = Math.round(targetRef.current);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        stepBy(-1);
      }
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey);

    return () => {
      if (snapTimer.current) clearTimeout(snapTimer.current);
      gsap.ticker.remove(tick);
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
    };
  }, [items.length, mode, stepBy]);

  const active = items[activeIdx] || items[0];

  return (
    <section className={`work-index work-index--${mode}`} aria-label={dict.workHeading}>
      {mode === "wheel" ? (
        <div
          ref={stageRef}
          className="wheel-stage"
          data-lenis-prevent
        >
          <div className="wheel-arc wheel-arc--left">
            {SLOTS.map((slotOffset, slotIdx) => {
              const itemIdx = mod(baseRound + slotOffset, items.length);
              const entry = items[itemIdx];
              const isCenter = slotOffset === 0;
              return (
                <div
                  key={`${slotOffset}-${entry.index}`}
                  ref={(el) => {
                    leftRefs.current[slotIdx] = el;
                  }}
                  className={`wheel-card ${isCenter ? "is-center" : ""}`}
                >
                  {isCenter ? (
                    <Link
                      href={entry.href}
                      className="wheel-card__frame"
                      data-cursor={lang === "id" ? "BUKA" : "OPEN"}
                      aria-label={`${entry.title}: ${entry.cta}`}
                    >
                      {entry.video ? (
                        <ViewportVideo
                          key={entry.video}
                          video={entry.video}
                          poster={entry.poster}
                          alt={entry.title}
                          width={1280}
                          height={720}
                          sizes="(max-width: 900px) 88vw, 40vw"
                          priority
                        />
                      ) : (
                        <Image
                          src={entry.poster}
                          alt={entry.title}
                          width={1280}
                          height={720}
                          priority
                          sizes="(max-width: 900px) 88vw, 40vw"
                          className="wheel-card__img"
                        />
                      )}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="wheel-card__frame wheel-card__peek"
                      data-cursor={lang === "id" ? "PUTAR" : "SPIN"}
                      aria-label={`${entry.title} (${entry.index})`}
                      onClick={() => stepBy(slotOffset)}
                    >
                      <Image
                        src={entry.poster}
                        alt={entry.title}
                        width={960}
                        height={540}
                        sizes="34vw"
                        className="wheel-card__img"
                      />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="wheel-center">
            <span className="wheel-counter">
              N°{active.index} / 0{items.length}
            </span>

            <h1 className="wheel-title">{active.title}</h1>

            <div className="wheel-chips">
              <span className="wheel-chip">{active.tags[0]}</span>
              <span className="wheel-chip">{active.year}</span>
            </div>

            <div className="wheel-actions">
              <button
                type="button"
                className="wheel-step-btn"
                aria-label={lang === "id" ? "Proyek sebelumnya" : "Previous work"}
                onClick={() => stepBy(-1)}
              >
                ‹
              </button>

              <Link href={active.href} className="wheel-open-btn">
                <span className="roll-text" data-text={active.cta}>
                  <span>{active.cta}</span>
                </span>
              </Link>

              <button
                type="button"
                className="wheel-step-btn"
                aria-label={lang === "id" ? "Proyek berikutnya" : "Next work"}
                onClick={() => stepBy(1)}
              >
                ›
              </button>
            </div>

            <p className="wheel-hint">{dict.workView.wheelHint}</p>
          </div>

          <div className="wheel-arc wheel-arc--right" aria-hidden="true">
            {SLOTS.map((slotOffset, slotIdx) => {
              const itemIdx = mod(baseRound + slotOffset, items.length);
              const entry = items[itemIdx];
              const isCenter = slotOffset === 0;
              return (
                <div
                  key={`emb-${slotOffset}-${entry.index}`}
                  ref={(el) => {
                    rightRefs.current[slotIdx] = el;
                  }}
                  className={`wheel-emblem ${isCenter ? "is-center" : ""}`}
                  onClick={() => {
                    if (!isCenter) stepBy(slotOffset);
                  }}
                >
                  <div className="wheel-emblem__plate">
                    <BrandIcon brand={entry.emblem} size={52} />
                    <span className="wheel-emblem__code">{entry.index}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {mode === "grid" ? (
        <div className="work-grid-stage">
          <header className="subpage-head">
            <h1 className="subpage-title">{dict.workHeading}</h1>
            <p className="subpage-sub">{dict.workMeta}</p>
          </header>

          <div className="work-cards-grid">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="work-gallery-card"
                data-cursor={lang === "id" ? "BUKA" : "OPEN"}
              >
                <div className="work-gallery-card__media">
                  {item.video ? (
                    <ViewportVideo
                      video={item.video}
                      poster={item.poster}
                      alt={item.title}
                      width={1280}
                      height={720}
                      sizes="(max-width: 900px) 92vw, 45vw"
                    />
                  ) : (
                    <Image
                      src={item.poster}
                      alt={item.title}
                      width={1280}
                      height={720}
                      sizes="(max-width: 900px) 92vw, 45vw"
                      className="wheel-card__img"
                    />
                  )}
                </div>
                <div className="work-gallery-card__foot">
                  <div>
                    <span className="work-gallery-card__idx">N°{item.index}</span>
                    <h2 className="work-gallery-card__title">{item.title}</h2>
                    <p className="work-gallery-card__line">{item.line}</p>
                  </div>
                  <div className="work-clean-row__tags">
                    {item.tags.map((t) => (
                      <span key={t} className="work-tag">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {mode === "list" ? (
        <div className="work-grid-stage">
          <header className="subpage-head">
            <h1 className="subpage-title">{dict.workHeading}</h1>
            <p className="subpage-sub">{dict.workMeta}</p>
          </header>

          <div className="work-clean-list">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="work-clean-row"
                data-cursor={lang === "id" ? "BUKA" : "OPEN"}
              >
                <span className="work-clean-row__idx">{item.index}</span>
                <div className="work-clean-row__main">
                  <h2 className="work-clean-row__title">{item.title}</h2>
                  <p className="work-clean-row__line">{item.role} · {item.line}</p>
                </div>
                <div className="work-clean-row__tags">
                  {item.tags.map((t) => (
                    <span key={t} className="work-tag">
                      {t}
                    </span>
                  ))}
                </div>
                <span className="work-clean-row__year">{item.year}</span>
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      <div
        className="work-mode-dock"
        role="tablist"
        aria-label={lang === "id" ? "Mode tampilan karya" : "Work view mode"}
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "list"}
          className={`work-mode-btn ${mode === "list" ? "is-active" : ""}`}
          onClick={() => setMode("list")}
        >
          {dict.workView.listLabel}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "wheel"}
          className={`work-mode-btn ${mode === "wheel" ? "is-active" : ""}`}
          onClick={() => setMode("wheel")}
        >
          {dict.workView.wheelLabel}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "grid"}
          className={`work-mode-btn ${mode === "grid" ? "is-active" : ""}`}
          onClick={() => setMode("grid")}
        >
          {dict.workView.gridLabel}
        </button>
      </div>
    </section>
  );
}
