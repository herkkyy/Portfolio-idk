"use client";

import { memo, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { ViewportVideo } from "@/components/ViewportVideo";
import { getDictionary, prefixPath } from "@/data/site";
import type { BrandKey, Lang } from "@/data/types";
import { ProjectField } from "./work/ProjectField";
import { canBrowse, createWheelCaption, useWorkTransition } from "./work/workMotion";
import styles from "./work/Work.module.css";

type ViewMode = "wheel" | "grid" | "list";

interface WorkEntry {
  index: string;
  title: string;
  tags: [string, string];
  year: string;
  href: string;
  cta: string;
  poster: string;
  video?: string;
  emblem: BrandKey;
}

const SLOTS = [-2, -1, 0, 1, 2] as const;
const modes = ["list", "wheel", "grid"] as const;
type Selection = { mode: ViewMode; index: number };
let returnToWork: Selection | null = null;

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

const WheelTitle = memo(function WheelTitle({ title }: { title: string }) {
  const glyphs = Array.from(title);
  const last = glyphs.length - 1;
  const spread = Math.min(200, last * 26);
  return (
    <span className={styles.letters} style={{ fontSize: `min(1em, ${173 / glyphs.length}cqi)` }}>
      {glyphs.map((char, i) => (
        <span key={i} data-letter={char} style={{ animationDelay: `${140 + Math.round(spread * (i / (last || 1)) ** .85)}ms` }}>
          {char}
        </span>
      ))}
    </span>
  );
});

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

  const root = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const leftRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rightRefs = useRef<(HTMLDivElement | null)[]>([]);

  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const velRef = useRef(0);
  const wakeWheel = useRef<() => void>(() => {});
  const activeIdxRef = useRef(0);
  const baseRoundRef = useRef(0);

  const stepBy = useCallback((delta: number) => {
    targetRef.current = Math.round(targetRef.current) + delta;
    wakeWheel.current();
  }, []);

  const select = useCallback((index: number) => {
    activeIdxRef.current = index;
    setActiveIdx(index);
  }, []);

  const alignWheel = useCallback((index: number) => {
    currentRef.current = targetRef.current = baseRoundRef.current = index;
    velRef.current = 0;
    setBaseRound(index);
  }, []);

  useLayoutEffect(() => {
    const previous = history.state?.herkyWork ?? returnToWork;
    if (!previous || !modes.includes(previous.mode) || !items[previous.index]) return;
    const focus = () => {
      if (document.querySelector('[role="dialog"]:not([hidden])')) return;
      root.current?.querySelector<HTMLElement>(
        `.wheel-open-btn, [data-work-item="${previous.index}"]`
      )?.focus({ preventScroll: true });
    };
    let frame = requestAnimationFrame(() => {
      returnToWork = null;
      select(previous.index);
      alignWheel(previous.index);
      setMode(previous.mode);
      frame = requestAnimationFrame(focus);
    });
    return () => cancelAnimationFrame(frame);
  }, [alignWheel, items, select]);

  useLayoutEffect(() => {
    if (mode !== "wheel") return;
    const stage = stageRef.current;
    if (!stage) return;

    const total = items.length;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const caption = createWheelCaption(stage, currentRef.current);

    const layoutSlots = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const compact = vw <= 900;

      const cur = motion.matches ? Math.round(targetRef.current) : currentRef.current;
      const baseInt = Math.round(cur);
      const frac = cur - baseInt;
      const vel = motion.matches ? 0 : velRef.current;

      const nextActive = mod(baseInt, total);
      if (nextActive !== activeIdxRef.current) {
        select(nextActive);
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
        if (leftEl) {
          const focus = Math.min(1, Math.abs(rel)) * .9;
          const speed = Math.min(1, Math.abs(vel) * 9) * 1.1;
          const blur = compact || motion.matches ? 0 : Math.round((focus + speed) * 8) / 8;
          leftEl.style.filter = blur ? `blur(${blur}px)` : "";
        }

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

    let frame = 0;
    let last = 0;
    let snapTimer: ReturnType<typeof setTimeout>;
    const tick = (time: number) => {
      frame = 0;
      const frames = last ? Math.min(3, (time - last) * 0.06) : 1;
      const prev = currentRef.current;
      const delta = targetRef.current - prev;
      const settled = motion.matches || Math.abs(delta) < 0.0001;
      currentRef.current = settled ? targetRef.current : prev + delta * (1 - 0.91 ** frames);
      velRef.current = settled ? 0 : (currentRef.current - prev) / frames;
      layoutSlots();
      const moving = caption(currentRef.current, targetRef.current, frames, motion.matches);
      last = settled && !moving ? 0 : time;
      if (last) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    wakeWheel.current = wake;
    layoutSlots();

    const scheduleSnap = () => {
      clearTimeout(snapTimer);
      snapTimer = setTimeout(() => {
        targetRef.current = Math.round(targetRef.current);
        wake();
      }, 180);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || !canBrowse()) return;
      e.preventDefault();
      const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const step = Math.max(-0.55, Math.min(0.55, raw * 0.0024));
      targetRef.current += step;
      wake();
      scheduleSnap();
    };

    let pointer = -1;
    let dragging = false;
    let dragStart = 0;
    let dragBase = 0;

    const onDown = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0 || (e.target as Element)?.closest(".wheel-actions")) return;
      clearTimeout(snapTimer);
      pointer = e.pointerId;
      dragging = false;
      dragStart = window.innerWidth <= 900 ? e.clientX : e.clientY;
      dragBase = targetRef.current;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      const pos = window.innerWidth <= 900 ? e.clientX : e.clientY;
      const delta = dragStart - pos;
      if (!dragging && Math.abs(delta) < 6) return;
      dragging = true;
      stage.setPointerCapture(pointer);
      targetRef.current = dragBase + delta / 230;
      wake();
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      pointer = -1;
      if (!dragging) return;
      dragging = false;
      targetRef.current = Math.round(targetRef.current);
      wake();
    };

    const onKey = (e: KeyboardEvent) => {
      if (!canBrowse(e)) return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === "Enter" && document.activeElement === document.body) {
        stage.querySelector<HTMLElement>(".wheel-open-btn")?.click();
      }
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", wake);
    motion.addEventListener("change", wake);

    return () => {
      clearTimeout(snapTimer);
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", wake);
      motion.removeEventListener("change", wake);
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
    };
  }, [items, mode, stepBy, select]);

  const captureMedia = useWorkTransition(root, mode);
  const changeMode = (next: ViewMode) => {
    if (mode === next) return;
    captureMedia();
    if (next === "wheel") alignWheel(activeIdxRef.current);
    setMode(next);
  };

  const active = items[activeIdx] || items[0];

  return (
    <section
      ref={root}
      className={`work-index work-index--${mode} ${styles.index}`}
      aria-label={dict.workHeading}
      data-project={active.index}
      onClickCapture={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const anchor = (e.target as Element).closest("a");
        const index = items.findIndex((item) => item.href === anchor?.pathname);
        if (index === -1) return;
        returnToWork = { mode, index };
        history.replaceState({ ...history.state, herkyWork: returnToWork }, "");
      }}
    >
      <div id="work-panel" role="tabpanel" aria-labelledby={`mode-${mode}`}>
      {mode === "wheel" ? (
        <div
          ref={stageRef}
          className="wheel-stage"
          data-lenis-prevent
          data-pulse-on-tap
          onDragStart={(event) => event.preventDefault()}
        >
          <div className="wheel-arc wheel-arc--left">
            {SLOTS.map((slotOffset, slotIdx) => {
              const itemIdx = mod(baseRound + slotOffset, items.length);
              const entry = items[itemIdx];
              const isCenter = slotOffset === 0;
              return (
                <div
                  key={slotOffset}
                  ref={(el) => {
                    leftRefs.current[slotIdx] = el;
                  }}
                  className={`wheel-card ${isCenter ? "is-center" : ""}`}
                >
                  {isCenter ? (
                    <Link
                      href={entry.href}
                      className="wheel-card__frame"
                      data-work-media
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
                          loading="eager"
                          fetchPriority="high"
                          sizes="(max-width: 900px) 88vw, 40vw"
                          className="wheel-card__img"
                        />
                      )}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="wheel-card__frame wheel-card__peek"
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

          <div className={`wheel-center ${styles.center}`}>
            <span className={`wheel-counter ${styles.window}`} data-caption-lag="0.16">
              {items.map((item, i) => (
                <span key={item.href} aria-hidden={i !== activeIdx}>N°{item.index} / 0{items.length}</span>
              ))}
            </span>

            <h1 className={`wheel-title ${styles.window} ${styles.headline}`} aria-label={active.title} data-caption-lag="0.12">
              {items.map((item, i) => (
                <span key={item.href} aria-hidden={i !== activeIdx}><WheelTitle title={item.title} /></span>
              ))}
            </h1>

            <div className={styles.window} data-caption-lag="0.095">
              {items.map((item, i) => (
                <span key={item.href} className="wheel-chips" aria-hidden={i !== activeIdx}>
                  <span className="wheel-chip">{item.tags[0]}</span>
                  <span className="wheel-chip">{item.year}</span>
                </span>
              ))}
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

              <Link href={active.href} className="wheel-open-btn" aria-label={active.cta}>
                <span className={styles.window} data-caption-lag="0.075">
                  {items.map((item, i) => (
                    <span key={item.href} aria-hidden={i !== activeIdx}>
                      <span className="roll-text" data-text={item.cta}>
                        <span>{item.cta}</span>
                      </span>
                    </span>
                  ))}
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
                  key={slotOffset}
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

      {mode !== "wheel" && (
        <ProjectField
          key={mode}
          mode={mode}
          items={items}
          active={activeIdx}
          onSelect={select}
          heading={dict.workHeading}
        />
      )}
      </div>

      <div
        className="work-mode-dock"
        role="tablist"
        aria-label={lang === "id" ? "Mode tampilan karya" : "Work view mode"}
        onKeyDown={(event) => {
          const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
          if (!step) return;
          event.preventDefault();
          const next = modes[mod(modes.indexOf(mode) + step, modes.length)];
          changeMode(next);
          event.currentTarget.querySelector<HTMLElement>(`#mode-${next}`)?.focus();
        }}
      >
        <span aria-hidden="true" className={styles.indicator} />
        {modes.map((value) => (
          <button
            key={value}
            type="button"
            id={`mode-${value}`}
            role="tab"
            tabIndex={mode === value ? 0 : -1}
            aria-selected={mode === value}
            aria-controls="work-panel"
            className={`work-mode-btn ${mode === value ? "is-active" : ""}`}
            onClick={() => changeMode(value)}
          >
            {dict.workView[`${value}Label`]}
          </button>
        ))}
      </div>
    </section>
  );
}
