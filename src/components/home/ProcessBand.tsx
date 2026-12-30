"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePage } from "@/engine/next";
import { prefersReducedMotion } from "@/engine/env";
import { prefixPath } from "@/data/site";
import type { SiteDictionary } from "@/data/types";
import { MomentsBand } from "./MomentsBand";
import styles from "./Home.module.css";

gsap.registerPlugin(ScrollTrigger);

type Pt = { x: number; y: number };

const ROUTE_DATA: ReadonlyArray<readonly [number, number] | number> = [
  [212, 0],
  [244, 66],
  [324, 122],
  [428, 168],
  [520, 162],
  [554, 122],
  [526, 82],
  [462, 68],
  [402, 90],
  [378, 138],
  [386, 204],
  [412, 262],
  0,
  [410, 326],
  [364, 382],
  [302, 434],
  [284, 492],
  [324, 536],
  [440, 548],
  [612, 532],
  [768, 536],
  [856, 526],
  [876, 488],
  [848, 454],
  [802, 458],
  [784, 494],
  [814, 534],
  [908, 554],
  [962, 578],
  1,
  [972, 642],
  [934, 706],
  [832, 758],
  [684, 796],
  [544, 832],
  [456, 872],
  2,
  [432, 938],
  [458, 1002],
  [548, 1048],
  [688, 1076],
  [828, 1106],
  [926, 1148],
  3,
  [944, 1216],
  [898, 1278],
  [784, 1326],
  [640, 1366],
  [518, 1408],
  [466, 1456],
  4,
  [476, 1516],
  [512, 1572],
];

const STEP_SIDES: ReadonlyArray<"right" | "left"> = [
  "right",
  "left",
  "right",
  "left",
  "right",
];

function catmullRomSvg(pts: Pt[]): string[] {
  const fmt = (p: Pt) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  const segs: string[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = {
      x: p1.x + (p2.x - p0.x) / 6,
      y: p1.y + (p2.y - p0.y) / 6,
    };
    const c2 = {
      x: p2.x - (p3.x - p1.x) / 6,
      y: p2.y - (p3.y - p1.y) / 6,
    };
    segs.push(` C ${fmt(c1)} ${fmt(c2)} ${fmt(p2)}`);
  }
  return segs;
}

function buildConcentricLoopPath(w: number, h: number, discRadius: number): string {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const r = discRadius + (w < 760 ? 22 : 36);
  const k = 0.55228475;
  const f = (n: number) => n.toFixed(1);

  return [
    `M -80 ${f(cy + r * 0.84)}`,
    `C ${f(cx * 0.34)} ${f(cy + r * 1.16)}, ${f(cx - r * 1.08)} ${f(cy + r)}, ${f(cx)} ${f(cy + r)}`,
    `C ${f(cx - k * r)} ${f(cy + r)}, ${f(cx - r)} ${f(cy + k * r)}, ${f(cx - r)} ${f(cy)}`,
    `C ${f(cx - r)} ${f(cy - k * r)}, ${f(cx - k * r)} ${f(cy - r)}, ${f(cx)} ${f(cy - r)}`,
    `C ${f(cx + k * r)} ${f(cy - r)}, ${f(cx + r)} ${f(cy - k * r)}, ${f(cx + r)} ${f(cy)}`,
    `C ${f(cx + r)} ${f(cy + k * r)}, ${f(cx + k * r)} ${f(cy + r)}, ${f(cx)} ${f(cy + r)}`,
    `C ${f(cx + r * 1.14)} ${f(cy + r)}, ${f(cx + (w - cx) * 0.62)} ${f(cy - r * 0.6)}, ${f(w + 80)} ${f(cy - r * 0.54)}`,
  ].join(" ");
}

export function ProcessBand({ dict }: { dict: SiteDictionary }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const riderRef = useRef<SVGGElement>(null);

  const outroStageRef = useRef<HTMLDivElement>(null);
  const outroSvgRef = useRef<SVGSVGElement>(null);
  const outroRibbonRef = useRef<SVGPathElement>(null);
  const outroDiscRef = useRef<HTMLAnchorElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const [marqueePaused, setMarqueePaused] = useState(false);

  const setup = useCallback(() => {
    const map = mapRef.current;
    const svg = svgRef.current;
    const route = routeRef.current;
    const trail = trailRef.current;
    const rider = riderRef.current;
    const outroStage = outroStageRef.current;
    const outroSvg = outroSvgRef.current;
    const outroRib = outroRibbonRef.current;
    const outroDisc = outroDiscRef.current;
    const marqueeTrack = marqueeTrackRef.current;
    if (!map || !svg || !route || !trail || !rider) return;

    const steps = [...map.querySelectorAll<HTMLElement>(".derweg-step")];
    const rawPts: Pt[] = [];
    const anchorIndices: number[] = [];
    for (const item of ROUTE_DATA) {
      if (typeof item === "number") {
        anchorIndices[item] = rawPts.length - 1;
      } else {
        rawPts.push({ x: item[0], y: item[1] });
      }
    }
    const maxRawY = Math.max(...rawPts.map((p) => p.y));

    const cleanups: (() => void)[] = [];
    const mm = gsap.matchMedia();

    mm.add(
      {
        wide: "(min-width: 900px)",
        narrow: "(max-width: 899.99px)",
        calm: "(prefers-reduced-motion: reduce)",
      },
      (ctx) => {
        const { wide, calm } = ctx.conditions as {
          wide: boolean;
          calm: boolean;
        };

        if (!wide) {
          steps.forEach((step) => step.classList.add("is-reached"));
          return () => steps.forEach((step) => step.classList.remove("is-reached"));
        }

        let totalLen = 1;
        let stopLengths: number[] = [];
        let lastReached = -2;

        const layoutMap = () => {
          const w = map.clientWidth || 1200;
          const scale = w / 1400;
          const verticalScale = Math.max(0.79, scale);
          const scaled = rawPts.map((p) => ({
            x: p.x * scale,
            y: p.y * verticalScale,
          }));
          const h = Math.round(maxRawY * verticalScale + 150);
          map.style.height = `${h}px`;
          svg.setAttribute("width", String(w));
          svg.setAttribute("height", String(h));

          const segs = catmullRomSvg(scaled);
          let dAcc = `M ${scaled[0].x.toFixed(1)} ${scaled[0].y.toFixed(1)}`;
          stopLengths = [];

          segs.forEach((seg, segIdx) => {
            dAcc += seg;
            const ptIdx = segIdx + 1;
            const stepSlot = anchorIndices.indexOf(ptIdx);
            if (stepSlot !== -1) {
              trail.setAttribute("d", dAcc);
              stopLengths[stepSlot] = trail.getTotalLength();
            }
          });

          route.setAttribute("d", dAcc);
          trail.setAttribute("d", dAcc);
          totalLen = trail.getTotalLength();
          trail.style.strokeDasharray = `${totalLen}`;

          steps.forEach((step, idx) => {
            const ptIdx = anchorIndices[idx] ?? 0;
            const anchor = scaled[ptIdx] || scaled[0];
            const side = STEP_SIDES[idx] || "right";
            step.dataset.side = side;
            step.style.top = `${Math.max(8, anchor.y - 22)}px`;
            if (side === "right") {
              step.style.left = `${Math.min(anchor.x + 34, w - 350)}px`;
              step.style.right = "";
            } else {
              step.style.right = `${Math.min(w - anchor.x + 34, w - 350)}px`;
              step.style.left = "";
            }
          });
        };

        const setProgress = (p: number) => {
          const drawn = totalLen * p;
          trail.style.strokeDashoffset = `${totalLen - drawn}`;
          const pt = trail.getPointAtLength(
            Math.max(0, Math.min(totalLen, drawn))
          );
          rider.setAttribute(
            "transform",
            `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`
          );

          let reached = -1;
          for (let i = 0; i < stopLengths.length; i++) {
            if (drawn >= (stopLengths[i] ?? 0) - 6) reached = i;
          }
          if (reached !== lastReached) {
            lastReached = reached;
            steps.forEach((s, idx) =>
              s.classList.toggle("is-reached", idx <= reached)
            );
          }
        };

        map.classList.add("is-drawn");
        layoutMap();

        let lastW = map.clientWidth;
        const ro = new ResizeObserver(() => {
          if (map.clientWidth !== lastW) {
            lastW = map.clientWidth;
            layoutMap();
          }
        });
        ro.observe(map);

        const resetStyles = () => {
          ro.disconnect();
          map.classList.remove("is-drawn", "is-riding");
          map.style.height = "";
          steps.forEach((s) => {
            s.style.top = "";
            s.style.left = "";
            s.style.right = "";
            s.classList.remove("is-reached");
          });
        };

        if (calm) {
          setProgress(1);
          rider.style.display = "none";
          return () => {
            rider.style.display = "";
            resetStyles();
          };
        }

        map.classList.add("is-riding");
        setProgress(0.02);

        const st = ScrollTrigger.create({
          trigger: map,
          start: "top 66%",
          end: "bottom 68%",
          scrub: 0.7,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            layoutMap();
            setProgress(self.progress);
          },
          onUpdate: (self) => setProgress(self.progress),
        });

        return () => {
          st.kill();
          resetStyles();
        };
      }
    );

    cleanups.push(() => mm.revert());

    if (outroStage && outroSvg && outroRib && outroDisc) {
      let rLen = 1;
      const syncOutroLoop = () => {
        const w = Math.max(320, outroStage.clientWidth || window.innerWidth);
        const h = Math.max(240, outroStage.clientHeight || 340);
        const discR = outroDisc.offsetWidth * 0.5;
        outroSvg.setAttribute("viewBox", `0 0 ${w} ${h}`);
        outroRib.setAttribute("d", buildConcentricLoopPath(w, h, discR));
        rLen = outroRib.getTotalLength() || 1;
        outroRib.style.strokeDasharray = `${rLen}`;
      };

      syncOutroLoop();
      const roOutro = new ResizeObserver(() => syncOutroLoop());
      roOutro.observe(outroStage);
      cleanups.push(() => roOutro.disconnect());

      if (!prefersReducedMotion()) {
        gsap.set(outroRib, { strokeDashoffset: rLen });
        const ribSt = ScrollTrigger.create({
          trigger: outroStage.closest(".outro-band") || outroStage,
          start: "top 86%",
          end: "center 52%",
          scrub: 0.72,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            syncOutroLoop();
            outroRib.style.strokeDashoffset = `${rLen * (1 - self.progress)}`;
          },
          onUpdate: (self) => {
            outroRib.style.strokeDashoffset = `${rLen * (1 - self.progress)}`;
          },
        });
        cleanups.push(() => ribSt.kill());
      } else {
        outroRib.style.strokeDashoffset = "0";
      }
    }

    if (marqueeTrack && !prefersReducedMotion()) {
      const mTw = gsap.fromTo(
        marqueeTrack,
        { xPercent: 4 },
        {
          xPercent: -10,
          ease: "none",
          scrollTrigger: {
            trigger: marqueeTrack,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        }
      );
      cleanups.push(() => {
        mTw.scrollTrigger?.kill();
        mTw.kill();
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  usePage(setup);

  return (
    <>
      <section id="process" className={`band band--cobalt derweg-section ${styles.path}`}>
        <header className="derweg-head">
          <h2 className="derweg-heading" data-split="lines">
            {dict.processHeading}
          </h2>
          <p className="derweg-sub">{dict.processSub}</p>
        </header>

        <div ref={mapRef} className="derweg-map">
          <svg ref={svgRef} className="derweg-svg" aria-hidden="true">
            <path ref={routeRef} className="derweg-route" />
            <path ref={trailRef} className="derweg-trail" />
            <g ref={riderRef} className="derweg-rider">
              <circle r="16" className="derweg-rider__halo" />
              <circle r="7" className="derweg-rider__core" />
            </g>
          </svg>

          <ol className="derweg-steps">
            {dict.processStages.map((stage) => (
              <li key={stage.num} className="derweg-step">
                <span className="derweg-step__dot" aria-hidden="true" />
                <span className="derweg-step__num">{stage.num}</span>
                <h3 className="derweg-step__title">{stage.title}</h3>
                <p className="derweg-step__text">{stage.detail}</p>
                <span className="derweg-step__artifact">{stage.artifact}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <MomentsBand lang={dict.lang} />

      <section className={`outro-band ${styles.outro}`} aria-label={`${dict.outro.ctaTop} ${dict.outro.ctaBottom}`}>
        <button
          type="button"
          className={`outro-marquee-bar ${marqueePaused ? "is-paused" : ""}`}
          aria-pressed={marqueePaused}
          aria-label={
            marqueePaused
              ? dict.lang === "id"
                ? "Putar kembali pita teks"
                : "Resume marquee ticker"
              : dict.lang === "id"
              ? "Jeda pita teks berjalan"
              : "Pause marquee ticker"
          }
          onClick={() => setMarqueePaused((v) => !v)}
        >
          <span
            ref={marqueeTrackRef}
            className="outro-marquee"
            aria-hidden="true"
          >
            <span className="outro-marquee__loop">
              <span>{dict.outro.marquee}</span>
              <span className="outro-marquee__star" aria-hidden="true">
                ✦
              </span>
              <span>{dict.outro.marquee}</span>
              <span className="outro-marquee__star" aria-hidden="true">
                ✦
              </span>
              <span>{dict.outro.marquee}</span>
              <span className="outro-marquee__star" aria-hidden="true">
                ✦
              </span>
            </span>
          </span>
        </button>

        <div ref={outroStageRef} className="outro-cta-stage">
          <svg
            ref={outroSvgRef}
            className="sb-ribbon sb-ribbon--outro"
            viewBox="0 0 1440 380"
            fill="none"
            aria-hidden="true"
          >
            <path ref={outroRibbonRef} />
          </svg>

          <div className="outro-cta-pair">
            <Link
              ref={outroDiscRef}
              href={prefixPath(dict.lang, "/about")}
              className="outro-disc"
            >
              <span className="outro-disc__top">{dict.outro.ctaTop}</span>
              <strong className="outro-disc__bot">
                {dict.outro.ctaBottom}
              </strong>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
