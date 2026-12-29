"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollToTarget } from "@/engine";
import { isMobile, prefersReducedMotion } from "@/engine/env";
import { usePage } from "@/engine/next";
import type { SiteDictionary } from "@/data/types";

gsap.registerPlugin(ScrollTrigger);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
function setLabel(node: HTMLElement | null, value: string) {
  if (node && node.textContent !== value) node.textContent = value;
}

export function DecideBand({ dict }: { dict: SiteDictionary }) {
  const trackRef = useRef<HTMLElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const selRef = useRef<HTMLDivElement>(null);
  const sentenceRef = useRef<HTMLParagraphElement>(null);
  const keyRef = useRef<HTMLElement>(null);
  const uPathRef = useRef<SVGPathElement>(null);
  const dimBadgeRef = useRef<HTMLSpanElement>(null);

  const valSizeRef = useRef<HTMLSpanElement>(null);
  const valWeightRef = useRef<HTMLSpanElement>(null);
  const valTrackRef = useRef<HTMLSpanElement>(null);
  const valLeadRef = useRef<HTMLSpanElement>(null);
  const valAccentRef = useRef<HTMLSpanElement>(null);
  const valLineRef = useRef<HTMLSpanElement>(null);

  const [activeStage, setActiveStage] = useState(0);
  const activeStageRef = useRef(0);

  useEffect(() => {
    const selection = selRef.current;
    if (!selection) return;
    const observer = new ResizeObserver(([entry]) => {
      const { inlineSize, blockSize } = entry.borderBoxSize[0];
      if (inlineSize > 0) {
        setLabel(dimBadgeRef.current, `${Math.round(inlineSize)} × ${Math.round(blockSize)}`);
      }
    });
    observer.observe(selection, { box: "border-box" });
    return () => observer.disconnect();
  }, []);

  const applyProgress = useCallback(
    (p: number) => {
      const board = boardRef.current;
      const sent = sentenceRef.current;
      const keyEl = keyRef.current;
      const uPath = uPathRef.current;
      if (!board || !sent || !keyEl || !uPath) return;

      const s1 = smooth(clamp01(p / 0.22));
      const s2 = smooth(clamp01((p - 0.2) / 0.22));
      const s3 = smooth(clamp01((p - 0.4) / 0.22));
      const s4 = smooth(clamp01((p - 0.6) / 0.22));
      const s5 = smooth(clamp01((p - 0.78) / 0.22));

      const maxFs = Math.min(68, Math.max(30, window.innerWidth * 0.048));
      const fs = lerp(22, maxFs, s1);
      const opsz = Math.round(lerp(14, 72, s1));
      const wght = Math.round(lerp(400, 790, s2));
      const ls = lerp(0.0, -0.036, s3);
      const lh = lerp(1.44, 0.98, s3);

      sent.style.fontSize = `${fs.toFixed(1)}px`;
      sent.style.fontWeight = String(wght);
      sent.style.fontVariationSettings = `"opsz" ${opsz}, "wght" ${wght}`;
      sent.style.letterSpacing = `${ls.toFixed(3)}em`;
      sent.style.lineHeight = lh.toFixed(2);

      // Authentic S&B light artboard inside #1c1c1c Figma dot workspace (#ffffff -> #f3f0e7 on stage 04)
      board.style.backgroundColor = s4 > 0.35 ? "#f3f0e7" : "#ffffff";
      keyEl.style.color = s4 > 0.15 ? "#3a1fff" : "#121212";

      uPath.style.strokeDashoffset = String(1 - s5);
      uPath.style.opacity = s5 > 0.02 ? "1" : "0";

      setLabel(valSizeRef.current, String(Math.round(fs)));
      setLabel(valWeightRef.current, String(wght));
      setLabel(valTrackRef.current, `${(ls * 100).toFixed(1)}%`);
      setLabel(valLeadRef.current, `${Math.round(lh * 100)}%`);
      setLabel(valAccentRef.current, s4 > 0.15 ? "#3A1FFF" : "#121212");
      setLabel(valLineRef.current, s5 > 0.08 ? `${Math.round(s5 * 100)}%` : dict.decide.fields.off);

      const idx = Math.min(4, Math.floor(clamp01(p) * 4.999));
      if (idx !== activeStageRef.current) {
        activeStageRef.current = idx;
        setActiveStage(idx);
      }
    },
    [dict.decide.fields.off]
  );

  const progProxyRef = useRef({ v: 0.08 });

  const setup = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    if (prefersReducedMotion()) {
      applyProgress(1);
      stRef.current = null;
      return;
    }

    if (isMobile() || window.innerWidth <= 1060) {
      stRef.current = null;
      progProxyRef.current.v = 0.08;
      applyProgress(0.08);
      const tw = gsap.to(progProxyRef.current, {
        v: 1,
        duration: 1.55,
        ease: "power2.inOut",
        onUpdate: () => applyProgress(progProxyRef.current.v),
        scrollTrigger: {
          trigger: track,
          start: "top 78%",
          once: true,
        },
      });
      return () => {
        tw.scrollTrigger?.kill();
        tw.kill();
      };
    }

    applyProgress(0.05);
    const st = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.25,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        progProxyRef.current.v = self.progress;
        applyProgress(self.progress);
      },
    });
    stRef.current = st;

    return () => {
      stRef.current = null;
      st.kill();
    };
  }, [applyProgress]);

  usePage(setup);

  const jumpToStage = (idx: number) => {
    const targetProg = idx === 0 ? 0.08 : (idx + 0.92) / 5;
    const st = stRef.current;
    if (st) {
      const y = st.start + (st.end - st.start) * targetProg;
      scrollToTarget(y);
    } else if (prefersReducedMotion()) {
      applyProgress(targetProg);
    } else {
      gsap.to(progProxyRef.current, {
        v: targetProg,
        duration: 0.52,
        ease: "expo.out",
        overwrite: true,
        onUpdate: () => applyProgress(progProxyRef.current.v),
      });
    }
  };

  const currentStage = dict.decide.stages[activeStage] || dict.decide.stages[0];

  return (
    <section
      id="decide"
      ref={trackRef}
      className="decide-track"
      data-ghosts-stay="true"
    >
      <div className="decide-section">
        <div className="decide-shell">
          <div className="decide-top">
            <span className="decide-eyebrow">
              <span className="decide-eyebrow__slashes" aria-hidden="true">
                {"// "}
              </span>
              {dict.decide.eyebrow}
            </span>

            <div className="decide-top__right">
              <span className="decide-step-readout">
                {dict.decide.stepWord} <b>0{activeStage + 1}</b>/05
              </span>
              <div
                className="decide-steps"
                role="tablist"
                aria-label={dict.decide.eyebrow}
              >
                {dict.decide.stages.map((st, idx) => (
                  <button
                    key={st.label}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeStage}
                    className={`decide-step-pill ${
                      idx === activeStage ? "is-active" : ""
                    }`}
                    onClick={() => jumpToStage(idx)}
                  >
                    <span>0{idx + 1}</span>
                    <span>{st.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="decide-frame-label" aria-hidden="true">
            <b># {dict.decide.boardName}</b> Desktop · 1440
          </div>

          <div className="decide-grid">
            <div ref={boardRef} className="decide-board">
              <div className="decide-board__center">
                <div ref={selRef} className="decide-selection">
                  <span
                    className="decide-corner decide-corner--nw"
                    aria-hidden="true"
                  />
                  <span
                    className="decide-corner decide-corner--ne"
                    aria-hidden="true"
                  />
                  <span
                    className="decide-corner decide-corner--sw"
                    aria-hidden="true"
                  />
                  <span
                    className="decide-corner decide-corner--se"
                    aria-hidden="true"
                  />

                  <p ref={sentenceRef} className="decide-sentence">
                    {dict.decide.textLead}{" "}
                    <em ref={keyRef} className="decide-key">
                      {dict.decide.textKey}
                      <svg
                        className="decide-underline"
                        viewBox="0 0 240 16"
                        fill="none"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          ref={uPathRef}
                          pathLength={1}
                          strokeDasharray={1}
                          d="M3 11.5C68 4.2 168 14.4 237 9.2"
                          stroke="#ff5b2e"
                          strokeWidth="4.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </em>
                    .
                  </p>

                  <span ref={dimBadgeRef} className="decide-selection__dim">
                    780 × 312
                  </span>
                </div>
              </div>

              <p className="decide-say">{currentStage.say}</p>
            </div>

            <aside
              className="decide-inspector"
              aria-label="Typography and token inspector"
            >
              <div className="decide-inspector__head">
                <span className="decide-inspector__t" aria-hidden="true">
                  T
                </span>
                <strong>{dict.decide.boardName}</strong>
              </div>

              <div className="decide-inspector__group">
                <span className="decide-inspector__cat">
                  {dict.lang === "id" ? "Tipografi" : "Typography"}
                </span>

                <div className="decide-field">
                  <span>{dict.decide.fields.font}</span>
                  <strong>Bricolage</strong>
                </div>
                <div
                  className={`decide-field ${
                    currentStage.field === "size" ? "is-lit" : ""
                  }`}
                >
                  <span>{dict.decide.fields.size}</span>
                  <strong ref={valSizeRef}>24</strong>
                </div>
                <div
                  className={`decide-field ${
                    currentStage.field === "weight" ? "is-lit" : ""
                  }`}
                >
                  <span>{dict.decide.fields.weight}</span>
                  <strong ref={valWeightRef}>400</strong>
                </div>
                <div
                  className={`decide-field ${
                    currentStage.field === "spacing" ? "is-lit" : ""
                  }`}
                >
                  <span>{dict.decide.fields.tracking}</span>
                  <strong ref={valTrackRef}>0.0%</strong>
                </div>
                <div
                  className={`decide-field ${
                    currentStage.field === "spacing" ? "is-lit" : ""
                  }`}
                >
                  <span>{dict.decide.fields.leading}</span>
                  <strong ref={valLeadRef}>144%</strong>
                </div>
              </div>

              <div className="decide-inspector__group">
                <span className="decide-inspector__cat">
                  {dict.lang === "id" ? "Warna & Bukti" : "Color & Details"}
                </span>

                <div
                  className={`decide-field ${
                    currentStage.field === "colour" ? "is-lit" : ""
                  }`}
                >
                  <span>{dict.decide.fields.accent}</span>
                  <strong ref={valAccentRef}>#121212</strong>
                </div>
                <div
                  className={`decide-field ${
                    currentStage.field === "detail" ? "is-lit" : ""
                  }`}
                >
                  <span>{dict.decide.fields.underline}</span>
                  <strong ref={valLineRef}>{dict.decide.fields.off}</strong>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
