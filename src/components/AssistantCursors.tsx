"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { isTouch, prefersReducedMotion } from "@/engine/env";
import { onVeilReveal } from "@/engine/veil";
import { getDictionary } from "@/data/site";
import { useUi } from "@/context/UiContext";
import type { Lang } from "@/data/types";

interface SectionCue {
  who: 0 | 1;
  selector: string;
  rx: number;
  ry: number;
  en: string;
  id: string;
  afterMode?: "rest" | "away";
}

interface RouteChoreography {
  match: (basePath: string) => boolean;
  retreatAfterIntro?: boolean;
  useGhostsStayZones?: boolean;
  mobileEn: string;
  mobileId: string;
  intro?: {
    who: 0 | 1;
    selector: string;
    rx: number;
    ry: number;
    delayMs: number;
    holdMs: number;
    en: string;
    id: string;
  }[];
  scrollCues?: SectionCue[];
}

const CHOREOGRAPHY: RouteChoreography[] = [
  {
    match: (p) => p === "/",
    useGhostsStayZones: true,
    mobileEn: "Tap 01-05 below to morph scale, or explore Selected Work",
    mobileId: "Ketuk 01-05 untuk ubah skala, atau jelajahi Karya Pilihan",
    scrollCues: [
      {
        who: 1,
        selector: "#decide .decide-inspector",
        rx: 0.72,
        ry: 0.44,
        en: "Click 01-05 or scroll to morph scale",
        id: "Klik 01-05 atau scroll ubah skala",
      },
      {
        who: 0,
        selector: "#work .work-clean-row",
        rx: 0.78,
        ry: 0.45,
        en: "Point at any row for instant reel",
        id: "Arahkan ke baris untuk video instan",
        afterMode: "away",
      },
    ],
  },
  {
    match: (p) => p === "/work",
    retreatAfterIntro: true,
    mobileEn: "Swipe wheel or switch to Grid / List view",
    mobileId: "Geser roda atau pilih tampilan Grid / Daftar",
    intro: [
      {
        who: 0,
        selector: ".wheel-stage",
        rx: 0.24,
        ry: 0.72,
        delayMs: 360,
        holdMs: 2400,
        en: "Spin the wheel or choose List or Grid",
        id: "Putar roda atau pilih Daftar atau Grid",
      },
    ],
  },
  {
    match: (p) => p === "/work/careercode",
    retreatAfterIntro: true,
    mobileEn: "Tap Prev/Next or Zoom any pitch slide",
    mobileId: "Ketuk Sebelumnya/Berikutnya atau Perbesar slide",
    intro: [
      {
        who: 1,
        selector: ".pitch-viewer__frame",
        rx: 0.82,
        ry: 0.22,
        delayMs: 380,
        holdMs: 2400,
        en: "Use arrow keys or zoom any slide",
        id: "Gunakan panah atau perbesar slide",
      },
    ],
  },
  {
    match: (p) => p.startsWith("/work/"),
    retreatAfterIntro: true,
    mobileEn: "Tap domain chips to filter verified schema",
    mobileId: "Ketuk chip domain untuk filter skema terverifikasi",
    intro: [
      {
        who: 0,
        selector: ".case-media-stage, .erd-card",
        rx: 0.78,
        ry: 0.26,
        delayMs: 380,
        holdMs: 2400,
        en: "Inspect live build & filter schema",
        id: "Cek sistem aktif & filter skema",
      },
    ],
  },
  {
    match: (p) => p === "/motionlab",
    retreatAfterIntro: true,
    mobileEn: "Tap card to preview reel, tap again for cinema audio",
    mobileId: "Ketuk kartu untuk preview, ketuk lagi untuk audio penuh",
    intro: [
      {
        who: 1,
        selector: ".major-row",
        rx: 0.84,
        ry: 0.28,
        delayMs: 340,
        holdMs: 2100,
        en: "Highlight a card to run its reel",
        id: "Arahkan ke kartu untuk putar video",
      },
    ],
  },
  {
    match: (p) => p === "/record",
    retreatAfterIntro: true,
    mobileEn: "Swipe 3D shelf & tap any book to open its dossier",
    mobileId: "Geser rak 3D & ketuk buku untuk buka arsipnya",
    intro: [
      {
        who: 0,
        selector: "[data-books-stage]",
        rx: 0.24,
        ry: 0.68,
        delayMs: 380,
        holdMs: 2200,
        en: "Hover a 3D book to peek inside",
        id: "Arahkan ke buku 3D untuk intip isi",
      },
    ],
  },
  {
    match: (p) => p.startsWith("/record/"),
    retreatAfterIntro: true,
    mobileEn: "Use TOC bar to jump chapters or × to return to shelf",
    mobileId: "Gunakan daftar isi atau × untuk kembali ke rak",
    intro: [],
  },
  {
    match: (p) => p === "/about",
    retreatAfterIntro: true,
    mobileEn: "Open the postcard to read my letter",
    mobileId: "Buka kartu pos untuk membaca suratku",
    intro: [
      {
        who: 1,
        selector: "[data-object='postcard']",
        rx: 0.78,
        ry: 0.81,
        delayMs: 520,
        holdMs: 2100,
        en: "Open the postcard",
        id: "Buka kartu pos",
      },
    ],
  },
];

interface GhostAgentState {
  x: number;
  y: number;
  restX: number;
  restY: number;
  awayX: number;
  awayY: number;
  mode: "rest" | "follow" | "away";
  targetEl: HTMLElement | null;
  rx: number;
  ry: number;
}

function isInGhostsStayZone(vh: number): boolean {
  const zones = document.querySelectorAll<HTMLElement>("[data-ghosts-stay]");
  for (let i = 0; i < zones.length; i++) {
    const r = zones[i].getBoundingClientRect();
    if (r.bottom > vh * 0.22 && r.top < vh * 0.82) {
      return true;
    }
  }
  return false;
}

export function AssistantCursors() {
  const pathname = usePathname() || "/";
  const { cmdkOpen, activeReel, activeSlide } = useUi();

  const hostRef = useRef<HTMLDivElement>(null);
  const ghost0Ref = useRef<HTMLDivElement>(null);
  const ghost1Ref = useRef<HTMLDivElement>(null);
  const say0Ref = useRef<HTMLSpanElement>(null);
  const say1Ref = useRef<HTMLSpanElement>(null);
  const noteRef = useRef<HTMLParagraphElement>(null);
  const noteTextRef = useRef<HTMLSpanElement>(null);

  const overlayOpen = pathname.endsWith("/hobby") || cmdkOpen || activeReel !== null || activeSlide !== null;

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const g0 = ghost0Ref.current;
    const g1 = ghost1Ref.current;
    const s0 = say0Ref.current;
    const s1 = say1Ref.current;
    const noteEl = noteRef.current;
    const noteTextEl = noteTextRef.current;
    if (!g0 || !g1 || !s0 || !s1 || !noteEl || !noteTextEl) return;

    const lang: Lang =
      pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en";
    const dict = getDictionary(lang);
    const basePath =
      pathname === "/id"
        ? "/"
        : pathname.startsWith("/id/")
        ? pathname.slice(3) || "/"
        : pathname;

    if (basePath === "/about/hobby") return;
    const routePlan =
      CHOREOGRAPHY.find((r) => r.match(basePath)) ?? CHOREOGRAPHY[0];

    let disposed = false;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const observers: IntersectionObserver[] = [];

    const vwInit = window.innerWidth;
    const vhInit = window.innerHeight;

    const agents: [GhostAgentState, GhostAgentState] = [
      {
        x: -110,
        y: vhInit * 0.81,
        restX: basePath === "/" ? 0.86 : 0.056,
        restY: basePath === "/" ? 0.83 : 0.81,
        awayX: -150,
        awayY: vhInit * 0.81,
        mode: "away",
        targetEl: null,
        rx: 0.5,
        ry: 0.5,
      },
      {
        x: vwInit + 110,
        y: vhInit * 0.24,
        restX: basePath === "/" ? 0.75 : 0.9,
        restY: basePath === "/" ? 0.135 : 0.24,
        awayX: vwInit + 160,
        awayY: vhInit * 0.24,
        mode: "away",
        targetEl: null,
        rx: 0.5,
        ry: 0.5,
      },
    ];

    const els: [HTMLDivElement, HTMLDivElement] = [g0, g1];
    const says: [HTMLSpanElement, HTMLSpanElement] = [s0, s1];

    els.forEach((el, idx) => {
      el.classList.remove("is-saying", "is-pulsing", "is-away");
      el.style.opacity = "0";
      el.style.transform = `translate3d(${agents[idx].x.toFixed(1)}px, ${agents[
        idx
      ].y.toFixed(1)}px, 0)`;
    });
    noteEl.classList.remove("is-on");

    const later = (fn: () => void, ms: number) => {
      const id = setTimeout(() => {
        timers.delete(id);
        if (!disposed) fn();
      }, ms);
      timers.add(id);
    };

    const setSay = (who: 0 | 1, text: string | null, pulse = false) => {
      const el = els[who];
      const sayEl = says[who];
      if (!text) {
        el.classList.remove("is-saying", "is-pulsing");
        return;
      }
      sayEl.textContent = text;
      el.classList.add("is-saying");
      if (pulse) {
        el.classList.remove("is-pulsing");
        void el.offsetWidth;
        el.classList.add("is-pulsing");
      }
    };

    const resolveIdleMode = (): "rest" | "away" => {
      if (routePlan.useGhostsStayZones) {
        return isInGhostsStayZone(window.innerHeight) ? "rest" : "away";
      }
      return routePlan.retreatAfterIntro ? "away" : "rest";
    };

    const sendToSelector = (
      who: 0 | 1,
      selector: string,
      rx: number,
      ry: number,
      text: string,
      holdMs: number,
      afterMode?: "rest" | "away"
    ) => {
      const node = document.querySelector<HTMLElement>(selector);
      if (!node) {
        agents[who].mode = afterMode ?? resolveIdleMode();
        return;
      }
      agents[who].targetEl = node;
      agents[who].rx = rx;
      agents[who].ry = ry;
      agents[who].mode = "follow";
      setSay(who, null);

      later(() => {
        if (agents[who].mode !== "follow" || agents[who].targetEl !== node) {
          return;
        }
        setSay(who, text, true);
      }, 380);

      later(() => {
        setSay(who, null);
        agents[who].mode = afterMode ?? resolveIdleMode();
        agents[who].targetEl = null;
      }, holdMs);
    };

    let drawing = false;
    const frame = document.querySelector<HTMLElement>(".hero-intro-frame");
    const handle = document.querySelector<HTMLElement>(".build-handle--se");
    const statement = document.querySelector<HTMLElement>(".hero-statement");
    const stroke = document.querySelector<SVGPathElement>(".hero-underline path");
    const length = stroke?.getTotalLength() ?? 0;
    const drawEase = gsap.parseEase("power2.inOut");
    const point = (i: 0 | 1, x: number, y: number) => {
      const el = els[i];
      const ag = agents[i];
      ag.x = x - 3;
      ag.y = y - 2;
      el.style.transform = `translate3d(${ag.x}px,${ag.y}px,0)`;
      el.style.opacity = "1";
      el.classList.remove("is-away");
      el.classList.toggle("is-left", x > window.innerWidth * 0.56);
      el.classList.toggle("is-above", y > window.innerHeight - 89);
    };

    const onBuild = (event: Event) => {
      if (!frame || !handle || !statement || !stroke || isTouch()) return;
      const p = (event as CustomEvent<{ progress: number }>).detail.progress;
      if (p === 1 && !frame.closest('[data-ready="true"]')) return;
      if (p === 1 || window.innerWidth <= 760) {
        const showHint = drawing && scrollY < 2 && p === 1 && window.innerWidth > 760;
        drawing = false;
        for (const agent of agents) agent.mode = resolveIdleMode();
        if (showHint) {
          setSay(0, dict.hero.ghostSayDone);
          later(() => setSay(0, null), 1550);
        }
        return;
      }
      drawing = true;
      const grip = handle.getBoundingClientRect();
      let x = grip.left + grip.width / 2;
      let y = grip.top + grip.height / 2;
      if (p < 0.30) {
        const bounds = frame.getBoundingClientRect();
        const progress = drawEase(Math.min(1, p / 0.19));
        const move = drawEase(Math.max(0, (p - 0.19) / 0.11));
        const edgeX = bounds.left + bounds.width * progress;
        const edgeY = bounds.top + bounds.height * progress;
        x = edgeX + (x - edgeX) * move;
        y = edgeY + (y - edgeY) * move;
      }
      point(0, x, y);
      if (p < 0.15) return;
      const matrix = stroke.getScreenCTM();
      if (!matrix) return;
      const amount = drawEase(Math.max(0, Math.min(1, (p - 0.64) / 0.27)));
      const pen = stroke.getPointAtLength(length * amount).matrixTransform(matrix);
      const label = statement.getBoundingClientRect();
      const travel = drawEase(Math.max(0, Math.min(1, (p - 0.38) / 0.26)));
      point(1, label.left + (pen.x - label.left) * travel,
        label.top + (pen.y - label.top) * travel);
    };
    if (basePath === "/") window.addEventListener("rh:hero-progress", onBuild);

    const onHeroHandleSnap = () => {
      if (basePath !== "/" || window.innerWidth <= 760 || isTouch()) return;
      const boxEl = document.querySelector<HTMLElement>(".build-box");
      if (!boxEl) return;
      agents[0].targetEl = boxEl;
      agents[0].rx = 0.5;
      agents[0].ry = 0.98;
      agents[0].mode = "follow";
      setSay(0, dict.hero.ghostSayDrag, true);
      later(() => {
        setSay(0, null);
        agents[0].targetEl = null;
        agents[0].mode = resolveIdleMode();
      }, 1650);
    };
    window.addEventListener("rh:hero-handle-snap", onHeroHandleSnap);

    const syncZonePresence = () => {
      if (!routePlan.useGhostsStayZones) return;
      const inZone = isInGhostsStayZone(window.innerHeight);
      for (let i = 0; i < 2; i++) {
        const ag = agents[i as 0 | 1];
        if (ag.mode === "follow") continue;
        ag.mode = inZone ? "rest" : "away";
      }
    };

    const onScrollCheck = () => {
      if (window.scrollY > 72) {
        noteEl.classList.remove("is-on");
      }
      syncZonePresence();
    };
    window.addEventListener("scroll", onScrollCheck, { passive: true });

    const tick = (timeSec: number, deltaMs: number) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (drawing || vw <= 760 || isTouch()) return;

      const menuDialog = document.getElementById("mobile-menu-overlay");
      const menuVisible = menuDialog
        ? !menuDialog.hasAttribute("hidden")
        : false;

      const dt = Math.min(deltaMs / 1000, 0.05);

      for (let i = 0; i < 2; i++) {
        const ag = agents[i as 0 | 1];
        const el = els[i as 0 | 1];

        if (basePath === "/work" && ag.mode === "follow" && !ag.targetEl?.isConnected) {
          ag.mode = "away";
          ag.targetEl = null;
          setSay(i as 0 | 1, null);
          el.style.opacity = "0";
          continue;
        }
        if (ag.mode === "away" && el.style.opacity === "0") continue;
        ag.awayX = i === 0 ? -150 : vw + 160;
        ag.awayY = vh * ag.restY;

        let tx = ag.awayX;
        let ty = ag.awayY;
        let speed = 0.075;

        if (ag.mode === "rest") {
          // S&B Lissajous figure-8 gentle idle drift
          const driftX = Math.sin(timeSec * 0.42 + i * 2.1) * 14;
          const driftY = Math.sin(timeSec * 0.67 + i * 1.6) * 9;
          tx = Math.min(Math.max(vw * ag.restX + driftX, 20), vw - 132);
          ty = Math.min(Math.max(vh * ag.restY + driftY, 86), vh - 96);
          speed = 0.062;
        } else if (
          ag.mode === "follow" &&
          ag.targetEl &&
          ag.targetEl.isConnected
        ) {
          const r = ag.targetEl.getBoundingClientRect();
          if (r.bottom < 36 || r.top > vh - 36 || r.width === 0) {
            ag.mode = resolveIdleMode();
            ag.targetEl = null;
            el.classList.remove("is-saying", "is-pulsing");
          } else {
            tx = Math.min(Math.max(r.left + r.width * ag.rx, 24), vw - 150);
            ty = Math.min(Math.max(r.top + r.height * ag.ry, 86), vh - 104);
            speed = 0.115;
          }
        }

        const alpha = 1 - Math.pow(1 - speed, dt * 60);
        ag.x += (tx - ag.x) * alpha;
        ag.y += (ty - ag.y) * alpha;

        el.style.transform = `translate3d(${ag.x.toFixed(1)}px, ${ag.y.toFixed(
          1
        )}px, 0)`;

        const isAway = menuVisible || ag.mode === "away";
        el.classList.toggle("is-away", isAway);
        if (isAway) {
          el.style.opacity = "0";
        } else {
          el.style.opacity = ag.mode === "rest" ? "0.82" : "1";
        }
        el.classList.toggle("is-left", ag.x > vw * 0.56);
        el.classList.toggle("is-above", ag.y > vh - 89);
      }
    };

    gsap.ticker.add(tick);

    const startChoreography = () => {
      if (disposed) return;

      if (window.innerWidth <= 760 || isTouch()) {
        const skipMobileToast =
          basePath === "/" ||
          basePath === "/about" ||
          basePath === "/work" ||
          basePath === "/record" ||
          basePath.startsWith("/record/");
        if (!skipMobileToast && window.scrollY <= 72) {
          noteTextEl.textContent =
            lang === "id" ? routePlan.mobileId : routePlan.mobileEn;
          noteEl.classList.add("is-on");
          later(() => noteEl.classList.remove("is-on"), 2800);
        }
        return;
      }

      if (basePath !== "/") {
        if (!routePlan.retreatAfterIntro) {
          agents[0].mode = "rest";
          agents[1].mode = "rest";
        }

        routePlan.intro?.forEach((step) => {
          later(() => {
            sendToSelector(
              step.who,
              step.selector,
              step.rx,
              step.ry,
              lang === "id" ? step.id : step.en,
              step.holdMs,
              routePlan.retreatAfterIntro ? "away" : "rest"
            );
          }, step.delayMs);
        });
      }

      routePlan.scrollCues?.forEach((cue) => {
        const node = document.querySelector<HTMLElement>(cue.selector);
        if (!node) return;
        const io = new IntersectionObserver(
          ([ent]) => {
            if (!ent.isIntersecting) return;
            io.disconnect();
            later(() => {
              sendToSelector(
                cue.who,
                cue.selector,
                cue.rx,
                cue.ry,
                lang === "id" ? cue.id : cue.en,
                2500,
                cue.afterMode
              );
            }, 220);
          },
          { threshold: 0.3 }
        );
        io.observe(node);
        observers.push(io);
      });
    };

    const cancelReveal = onVeilReveal(startChoreography);

    return () => {
      disposed = true;
      cancelReveal();
      window.removeEventListener("rh:hero-progress", onBuild);
      gsap.ticker.remove(tick);
      window.removeEventListener("scroll", onScrollCheck);
      window.removeEventListener("rh:hero-handle-snap", onHeroHandleSnap);
      observers.forEach((o) => o.disconnect());
      timers.forEach((t) => clearTimeout(t));
    };
  }, [pathname]);

  return (
    <div
      ref={hostRef}
      className={`sb-ghosts ${overlayOpen ? "is-suppressed" : ""}`}
      aria-hidden="true"
    >
      <div ref={ghost0Ref} className="sb-ghost sb-ghost--sys" data-ghost="sys">
        <svg
          className="sb-ghost__arrow"
          viewBox="0 0 22 22"
          width="20"
          height="20"
        >
          <path
            d="M3 2l15 8.2-6.6 1.6L8 18.4z"
            fill="#3a1fff"
            stroke="#ffffff"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
        </svg>
        <span className="sb-ghost__tag sb-ghost__tag--sys">Herky · Sys</span>
        <span ref={say0Ref} className="sb-ghost__say" />
      </div>

      <div ref={ghost1Ref} className="sb-ghost sb-ghost--lab" data-ghost="lab">
        <svg
          className="sb-ghost__arrow"
          viewBox="0 0 22 22"
          width="20"
          height="20"
        >
          <path
            d="M3 2l15 8.2-6.6 1.6L8 18.4z"
            fill="#ff5b2e"
            stroke="#ffffff"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
        </svg>
        <span className="sb-ghost__tag sb-ghost__tag--lab">Herky · Lab</span>
        <span ref={say1Ref} className="sb-ghost__say" />
      </div>

      <p ref={noteRef} className="sb-ghosts__note">
        <b>Herky</b> <span ref={noteTextRef} />
      </p>
    </div>
  );
}
