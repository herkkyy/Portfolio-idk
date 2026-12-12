"use client";

import { useCallback, useRef, useState } from "react";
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

  const applyProgress = useCallback(
    (p: number) => {
      const board = boardRef.current;
      const sel = selRef.current;
      const sent = sentenceRef.current;
      const keyEl = keyRef.current;
      const uPath = uPathRef.current;
      if (!board || !sent || !keyEl || !uPath) return;

      const s1 = smooth(clamp01(p / 0.22));
      const s2 = smooth(clamp01((p - 0.2) / 0.22));
      const s3 = smooth(clamp01((p - 0.4) / 0.22));
      const s4 = smooth(clamp01((p - 0.6) / 0.22));
      const s5 = smooth(clamp01((p - 0.78) / 0.22));

      const maxFs = Math.min(58, Math.max(30, window.innerWidth * 0.041));
      const fs = lerp(24, maxFs, s1);
      const wght = Math.round(lerp(400, 820, s2));
      const ls = lerp(0.028, -0.032, s3);
      const lh = lerp(1.42, 1.08, s3);

      sent.style.fontSize = `${fs.toFixed(1)}px`;
      sent.style.fontWeight = String(wght);
      sent.style.fontVariationSettings = `"wght" ${wght}`;
      sent.style.letterSpacing = `${ls.toFixed(3)}em`;
      sent.style.lineHeight = lh.toFixed(2);

      board.style.backgroundColor =
        s4 > 0.4 ? "rgba(16, 20, 36, 0.90)" : "rgba(21, 21, 24, 0.86)";
      keyEl.style.color = s4 > 0.15 ? "#ff5b2e" : "#f5f5f3";

      const totalLen = uPath.getTotalLength() || 240;
      uPath.style.strokeDasharray = String(totalLen);
      uPath.style.strokeDashoffset = String(totalLen * (1 - s5));

      if (valSizeRef.current)
        valSizeRef.current.textContent = `${Math.round(fs)} px`;
      if (valWeightRef.current) valWeightRef.current.textContent = String(wght);
      if (valTrackRef.current)
        valTrackRef.current.textContent = `${(ls * 100).toFixed(1)}%`;
      if (valLeadRef.current) valLeadRef.current.textContent = lh.toFixed(2);
      if (valAccentRef.current)
        valAccentRef.current.textContent = s4 > 0.15 ? "#FF5B2E" : "#F5F5F3";
      if (valLineRef.current)
        valLineRef.current.textContent =
          s5 > 0.08 ? `${Math.round(s5 * 100)}%` : dict.decide.fields.off;

      const boxEl = sel || sent;
      const r = boxEl.getBoundingClientRect();
      if (dimBadgeRef.current && r.width > 0) {
        dimBadgeRef.current.textContent = `${Math.round(r.width)} × ${Math.round(
          r.height
        )}`;
      }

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

    // On mobile & tablet (<=1060px), animate cleanly on viewport entry and allow smooth pill taps without heavy pin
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
    <section id="decide" ref={trackRef} className="decide-track">
      <div className="decide-section">
        <div className="decide-shell">
          <div className="decide-top">
            <span className="decide-eyebrow">
              {dict.decide.eyebrow} · 0{activeStage + 1} / 05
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

          <div className="decide-grid">
            <div ref={boardRef} className="decide-board">
              <div className="decide-board__chrome">
                <span>{dict.decide.boardName}</span>
                <span ref={dimBadgeRef} className="decide-board__dim">
                  360 × 124
                </span>
              </div>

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
                        viewBox="0 0 240 14"
                        fill="none"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          ref={uPathRef}
                          d="M3 10.5C68 3.6 168 3.2 237 9.2"
                          stroke="#ff5b2e"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </em>
                  </p>
                </div>
              </div>

              <p className="decide-say">{currentStage.say}</p>
            </div>

            <aside
              className="decide-inspector"
              aria-label="Typography and token inspector"
            >
              <div className="decide-field">
                <span>{dict.decide.fields.font}</span>
                <strong>Mona Sans</strong>
              </div>
              <div
                className={`decide-field ${
                  currentStage.field === "size" ? "is-lit" : ""
                }`}
              >
                <span>{dict.decide.fields.size}</span>
                <strong ref={valSizeRef}>26 px</strong>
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
                <strong ref={valTrackRef}>2.8%</strong>
              </div>
              <div
                className={`decide-field ${
                  currentStage.field === "spacing" ? "is-lit" : ""
                }`}
              >
                <span>{dict.decide.fields.leading}</span>
                <strong ref={valLeadRef}>1.42</strong>
              </div>
              <div
                className={`decide-field ${
                  currentStage.field === "colour" ? "is-lit" : ""
                }`}
              >
                <span>{dict.decide.fields.accent}</span>
                <strong ref={valAccentRef}>#F5F5F3</strong>
              </div>
              <div
                className={`decide-field ${
                  currentStage.field === "detail" ? "is-lit" : ""
                }`}
              >
                <span>{dict.decide.fields.underline}</span>
                <strong ref={valLineRef}>{dict.decide.fields.off}</strong>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
