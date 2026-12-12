"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { isTouch, prefersReducedMotion } from "@/engine/env";

interface GhostCue {
  selector: string;
  en: string;
  id: string;
  mobileEn: string;
  mobileId: string;
}

const ROUTE_CUES: { match: (basePath: string) => boolean; cues: GhostCue[] }[] = [
  {
    match: (p) => p === "/",
    cues: [
      {
        selector: "#decide .decide-steps",
        en: "Click 01-05 or scroll to scale type",
        id: "Klik 01-05 atau scroll ubah skala",
        mobileEn: "Tap 01-05 to morph typography",
        mobileId: "Ketuk 01-05 untuk ubah tipografi",
      },
      {
        selector: "#work .work-clean-row",
        en: "Point at a row for instant video",
        id: "Arahkan ke baris untuk video instan",
        mobileEn: "Tap any project to inspect case",
        mobileId: "Ketuk proyek untuk lihat studi kasus",
      },
      {
        selector: ".sticky-foot__hands, .sticky-foot__wordmark",
        en: "Sweep across the code hands & type",
        id: "Sapu kursor di tangan kode & huruf",
        mobileEn: "Tap email to copy address",
        mobileId: "Ketuk email untuk salin alamat",
      },
    ],
  },
  {
    match: (p) => p === "/work",
    cues: [
      {
        selector: ".wheel-stage, .work-cards-grid",
        en: "Drag, scroll, or use ↑ ↓ to spin wheel",
        id: "Geser, scroll, atau ↑ ↓ putar roda",
        mobileEn: "Swipe cards or use ‹ › to spin",
        mobileId: "Geser kartu atau tekan ‹ ›",
      },
    ],
  },
  {
    match: (p) => p === "/work/careercode",
    cues: [
      {
        selector: ".pitch-viewer__frame",
        en: "Use ← → keys or Zoom any slide",
        id: "Tekan ← → atau Perbesar slide",
        mobileEn: "Tap Prev/Next or Zoom slide",
        mobileId: "Ketuk Sebelumnya/Berikutnya atau Perbesar",
      },
    ],
  },
  {
    match: (p) => p.startsWith("/work/"),
    cues: [
      {
        selector: ".erd-card, .case-media-stage",
        en: "Filter schema tables or play preview",
        id: "Filter tabel skema atau putar video",
        mobileEn: "Tap domain chips to filter schema",
        mobileId: "Ketuk chip domain untuk filter skema",
      },
    ],
  },
  {
    match: (p) => p === "/motionlab",
    cues: [
      {
        selector: ".major-row",
        en: "Highlight a card to run its video",
        id: "Arahkan ke kartu untuk putar video",
        mobileEn: "Tap card to preview, tap again for audio",
        mobileId: "Ketuk kartu untuk preview, ketuk lagi untuk audio",
      },
    ],
  },
  {
    match: (p) => p === "/record",
    cues: [
      {
        selector: "[data-portrait-stage]",
        en: "Sweep or click portrait to reveal color",
        id: "Sapu atau klik potret untuk warna asli",
        mobileEn: "Tap portrait to trigger color wave",
        mobileId: "Ketuk potret untuk gelombang warna",
      },
      {
        selector: "[data-books-stage]",
        en: "Drag shelf & click any 3D book to open",
        id: "Geser rak & klik buku 3D untuk baca",
        mobileEn: "Swipe shelf & tap any 3D book to open",
        mobileId: "Geser rak & ketuk buku 3D untuk baca",
      },
    ],
  },
  {
    match: (p) => p === "/about",
    cues: [
      {
        selector: ".postcard",
        en: "Verified profile & downloadable CV",
        id: "Profil terverifikasi & unduh CV",
        mobileEn: "Tap Download CV for full summary",
        mobileId: "Ketuk Unduh CV untuk ringkasan lengkap",
      },
      {
        selector: "[data-stack-field]",
        en: "Sweep across stack chips to nudge",
        id: "Sapu chip teknologi untuk efek pegas",
        mobileEn: "Verified production & lab tools",
        mobileId: "Perangkat kerja & lab terverifikasi",
      },
    ],
  },
];

export function CustomCursor() {
  const pathname = usePathname() || "/";
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const ghostSayRef = useRef<HTMLSpanElement>(null);
  const mobileNoteRef = useRef<HTMLParagraphElement>(null);
  const mobileNoteTextRef = useRef<HTMLSpanElement>(null);

  // Desktop user follower cursor: scales smoothly from crisp 10px dot -> 34px halo -> 86px cobalt action pill
  useEffect(() => {
    const dot = dotRef.current;
    const labelEl = labelRef.current;
    if (!dot || !labelEl || isTouch() || prefersReducedMotion()) return;

    gsap.set(dot, { xPercent: -50, yPercent: -50, scale: 0.25, autoAlpha: 0 });
    const xTo = gsap.quickTo(dot, "x", { duration: 0.2, ease: "power3.out" });
    const yTo = gsap.quickTo(dot, "y", { duration: 0.2, ease: "power3.out" });

    let ptrX = -100;
    let ptrY = -100;
    let visible = false;
    let pressed = false;
    let mode: "rest" | "link" | "pill" = "rest";

    const applyScale = (nextMode: "rest" | "link" | "pill", isDown: boolean) => {
      const base = nextMode === "pill" ? 1 : nextMode === "link" ? 0.42 : 0.14;
      const mult = isDown ? 0.82 : 1;
      gsap.to(dot, {
        scale: base * mult,
        autoAlpha: visible ? 1 : 0,
        duration: nextMode === "pill" ? 0.32 : 0.22,
        ease: "expo.out",
        overwrite: "auto",
      });
    };

    const evaluateTarget = (target: Element | null) => {
      const el = target as HTMLElement | null;
      const pillHost = el?.closest?.<HTMLElement>("[data-cursor]");
      const text = pillHost?.dataset.cursor?.trim() || "";
      if (text) {
        if (labelEl.textContent !== text) labelEl.textContent = text;
        dot.dataset.mode = "pill";
        mode = "pill";
        applyScale("pill", pressed);
        return;
      }

      const interactive = el?.closest?.(
        "a[href], button, summary, [role='button'], [role='tab'], input, select"
      );
      dot.dataset.mode = interactive ? "link" : "rest";
      mode = interactive ? "link" : "rest";
      applyScale(mode, pressed);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const first = !visible;
      ptrX = e.clientX;
      ptrY = e.clientY;
      visible = true;
      if (first) {
        gsap.set(dot, { x: ptrX, y: ptrY });
      } else {
        xTo(ptrX);
        yTo(ptrY);
      }
      evaluateTarget(e.target as Element | null);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pressed = true;
      applyScale(mode, true);
    };

    const onUp = () => {
      if (!pressed) return;
      pressed = false;
      applyScale(mode, false);
    };

    const onScroll = () => {
      if (!visible || ptrX < 0) return;
      evaluateTarget(document.elementFromPoint(ptrX, ptrY));
    };

    const onLeave = () => {
      visible = false;
      gsap.to(dot, { autoAlpha: 0, duration: 0.2, overwrite: "auto" });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Multi-route S&B Ghost Cursor choreography (active on /, /work, /work/*, /motionlab, /record, /about)
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ghost = ghostRef.current;
    const sayEl = ghostSayRef.current;
    const noteEl = mobileNoteRef.current;
    const noteTextEl = mobileNoteTextRef.current;
    if (!ghost || !sayEl || !noteEl || !noteTextEl) return;

    const isId = pathname === "/id" || pathname.startsWith("/id/");
    const basePath =
      pathname === "/id"
        ? "/"
        : pathname.startsWith("/id/")
        ? pathname.slice(3) || "/"
        : pathname;

    const entry = ROUTE_CUES.find((r) => r.match(basePath));
    if (!entry) return;

    let disposed = false;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const observers: IntersectionObserver[] = [];

    let targetEl: HTMLElement | null = null;
    let activeMode: "away" | "follow" = "away";
    let gx = window.innerWidth + 120;
    let gy = window.innerHeight * 0.28;

    gsap.set(ghost, { x: gx, y: gy, autoAlpha: 0 });
    ghost.classList.remove("is-saying", "is-pulsing");
    noteEl.classList.remove("is-on");

    const later = (fn: () => void, ms: number) => {
      const id = setTimeout(() => {
        timers.delete(id);
        if (!disposed) fn();
      }, ms);
      timers.add(id);
    };

    const tick = (_time: number, deltaMs: number) => {
      if (window.innerWidth <= 760) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let tx = vw + 140;
      let ty = gy;
      let speed = 0.06;

      if (activeMode === "follow" && targetEl && targetEl.isConnected) {
        const r = targetEl.getBoundingClientRect();
        if (r.bottom < 40 || r.top > vh - 40) {
          activeMode = "away";
          ghost.classList.remove("is-saying", "is-pulsing");
        } else {
          tx = Math.min(Math.max(r.left + Math.min(r.width * 0.68, 420), 28), vw - 210);
          ty = Math.min(Math.max(r.top + Math.min(r.height * 0.36, 86), 88), vh - 110);
          speed = 0.095;
        }
      }

      const dt = Math.min(deltaMs / 1000, 0.05);
      const alpha = 1 - Math.pow(1 - speed, dt * 60);
      gx += (tx - gx) * alpha;
      gy += (ty - gy) * alpha;

      ghost.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
      ghost.style.opacity = activeMode === "away" ? "0" : "1";
      ghost.classList.toggle("is-left", gx > vw * 0.56);
    };

    gsap.ticker.add(tick);

    const triggerCue = (el: HTMLElement, cue: GhostCue) => {
      if (disposed) return;
      if (window.innerWidth <= 760 || isTouch()) {
        noteTextEl.textContent = isId ? cue.mobileId : cue.mobileEn;
        noteEl.classList.add("is-on");
        later(() => noteEl.classList.remove("is-on"), 2700);
        return;
      }

      targetEl = el;
      activeMode = "follow";
      ghost.classList.remove("is-saying", "is-pulsing");

      later(() => {
        sayEl.textContent = isId ? cue.id : cue.en;
        ghost.classList.add("is-saying", "is-pulsing");
      }, 480);

      later(() => {
        ghost.classList.remove("is-saying", "is-pulsing");
        activeMode = "away";
      }, 3400);
    };

    const armObservers = () => {
      if (disposed) return;
      entry.cues.forEach((cue, idx) => {
        const node = document.querySelector<HTMLElement>(cue.selector);
        if (!node) return;
        const io = new IntersectionObserver(
          ([ent]) => {
            if (!ent.isIntersecting) return;
            io.disconnect();
            later(() => triggerCue(node, cue), idx === 0 ? 360 : 220);
          },
          { threshold: 0.28 }
        );
        io.observe(node);
        observers.push(io);
      });
    };

    if (document.documentElement.classList.contains("is-veil-done")) {
      later(armObservers, 320);
    } else {
      const onVeilDone = () => later(armObservers, 320);
      window.addEventListener("rh:veil-done", onVeilDone, { once: true });
      timers.add(
        setTimeout(() => {
          window.removeEventListener("rh:veil-done", onVeilDone);
        }, 4000)
      );
    }

    return () => {
      disposed = true;
      gsap.ticker.remove(tick);
      observers.forEach((o) => o.disconnect());
      timers.forEach((t) => clearTimeout(t));
    };
  }, [pathname]);

  return (
    <>
      <div
        id="cursor"
        ref={dotRef}
        className="sb-cursor"
        data-mode="rest"
        aria-hidden="true"
      >
        <span ref={labelRef} className="sb-cursor__label" data-cursor-label />
      </div>

      <div className="sb-ghosts" aria-hidden="true">
        <div ref={ghostRef} className="sb-ghost">
          <svg
            className="sb-ghost__arrow"
            viewBox="0 0 22 22"
            width="22"
            height="22"
          >
            <path
              d="M3 2l15 8.2-6.6 1.6L8 18.4z"
              fill="#2541ff"
              stroke="#ffffff"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
          <span className="sb-ghost__tag">Herky</span>
          <span ref={ghostSayRef} className="sb-ghost__say" />
        </div>

        <p ref={mobileNoteRef} className="sb-ghosts__note">
          <b>Herky</b> <span ref={mobileNoteTextRef} />
        </p>
      </div>
    </>
  );
}
