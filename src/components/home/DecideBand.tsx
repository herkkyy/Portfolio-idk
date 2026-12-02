"use client";

import { useCallback, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isMobile, prefersReducedMotion } from "@/engine/env";
import { usePage } from "@/engine/next";
import type { SiteDictionary } from "@/data/types";

gsap.registerPlugin(ScrollTrigger);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

export function DecideBand({ dict }: { dict: SiteDictionary }) {
  const secRef = useRef<HTMLElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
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

  const [activeStage, setActiveStage] = useState(4);
  const activeStageRef = useRef(4);

  const applyProgress = useCallback(
    (p: number) => {
      const board = boardRef.current;
      const sent = sentenceRef.current;
      const keyEl = keyRef.current;
      const uPath = uPathRef.current;
      if (!board || !sent || !keyEl || !uPath) return;

      const s1 = smooth(clamp01(p / 0.2));
      const s2 = smooth(clamp01((p - 0.2) / 0.2));
      const s3 = smooth(clamp01((p - 0.4) / 0.2));
      const s4 = smooth(clamp01((p - 0.6) / 0.2));
      const s5 = smooth(clamp01((p - 0.8) / 0.2));

      const maxFs = Math.min(62, Math.max(30, window.innerWidth * 0.044));
      const fs = lerp(20, maxFs, s1);
      const wght = Math.round(lerp(380, 820, s2));
      const ls = lerp(0.035, -0.032, s3);
      const lh = lerp(1.46, 1.08, s3);

      sent.style.fontSize = `${fs.toFixed(1)}px`;
      sent.style.fontWeight = String(wght);
      sent.style.fontVariationSettings = `"wght" ${wght}`;
      sent.style.letterSpacing = `${ls.toFixed(3)}em`;
      sent.style.lineHeight = lh.toFixed(2);

      board.style.backgroundColor = s4 > 0.45 ? "#101320" : "#17171a";
      keyEl.style.color = s4 > 0.15 ? "#ff5b2e" : "#f5f5f3";

      const totalLen = uPath.getTotalLength() || 240;
      uPath.style.strokeDasharray = String(totalLen);
      uPath.style.strokeDashoffset = String(totalLen * (1 - s5));

      if (valSizeRef.current) valSizeRef.current.textContent = `${Math.round(fs)} px`;
      if (valWeightRef.current) valWeightRef.current.textContent = String(wght);
      if (valTrackRef.current)
        valTrackRef.current.textContent = `${(ls * 100).toFixed(1)}%`;
      if (valLeadRef.current) valLeadRef.current.textContent = lh.toFixed(2);
      if (valAccentRef.current)
        valAccentRef.current.textContent = s4 > 0.15 ? "#FF5B2E" : "#F5F5F3";
      if (valLineRef.current)
        valLineRef.current.textContent =
          s5 > 0.08 ? `${Math.round(s5 * 100)}%` : dict.decide.fields.off;

      const r = sent.getBoundingClientRect();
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

  const setup = useCallback(() => {
    const sec = secRef.current;
    if (!sec) return;

    if (prefersReducedMotion() || isMobile()) {
      applyProgress(1);
      return;
    }

    applyProgress(0);
    const st = ScrollTrigger.create({
      trigger: sec,
      start: "top top",
      end: "+=320%",
      pin: true,
      scrub: 0.35,
      invalidateOnRefresh: true,
      onUpdate: (self) => applyProgress(self.progress),
    });

    return () => st.kill();
  }, [applyProgress]);

  usePage(setup);

  const currentStage = dict.decide.stages[activeStage] || dict.decide.stages[0];

  return (
    <section id="decide" ref={secRef} className="decide-section">
      <div className="decide-shell">
        <div className="decide-top">
          <span className="decide-eyebrow">
            {dict.decide.eyebrow} · 0{activeStage + 1} / 05
          </span>
          <div className="decide-steps" role="tablist" aria-label={dict.decide.eyebrow}>
            {dict.decide.stages.map((st, idx) => (
              <button
                key={st.label}
                type="button"
                role="tab"
                aria-selected={idx === activeStage}
                className={`decide-step-pill ${
                  idx === activeStage ? "is-active" : ""
                }`}
                onClick={() => applyProgress((idx + 1) / 5)}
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
                680 × 180
              </span>
            </div>

            <div className="decide-selection">
              <span className="decide-corner decide-corner--nw" aria-hidden="true" />
              <span className="decide-corner decide-corner--ne" aria-hidden="true" />
              <span className="decide-corner decide-corner--sw" aria-hidden="true" />
              <span className="decide-corner decide-corner--se" aria-hidden="true" />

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

            <p className="decide-say">{currentStage.say}</p>
          </div>

          <aside className="decide-inspector" aria-label="Typography and token inspector">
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
              <strong ref={valSizeRef}>56 px</strong>
            </div>
            <div
              className={`decide-field ${
                currentStage.field === "weight" ? "is-lit" : ""
              }`}
            >
              <span>{dict.decide.fields.weight}</span>
              <strong ref={valWeightRef}>820</strong>
            </div>
            <div
              className={`decide-field ${
                currentStage.field === "spacing" ? "is-lit" : ""
              }`}
            >
              <span>{dict.decide.fields.tracking}</span>
              <strong ref={valTrackRef}>-3.2%</strong>
            </div>
            <div
              className={`decide-field ${
                currentStage.field === "spacing" ? "is-lit" : ""
              }`}
            >
              <span>{dict.decide.fields.leading}</span>
              <strong ref={valLeadRef}>1.08</strong>
            </div>
            <div
              className={`decide-field ${
                currentStage.field === "colour" ? "is-lit" : ""
              }`}
            >
              <span>{dict.decide.fields.accent}</span>
              <strong ref={valAccentRef}>#FF5B2E</strong>
            </div>
            <div
              className={`decide-field ${
                currentStage.field === "detail" ? "is-lit" : ""
              }`}
            >
              <span>{dict.decide.fields.underline}</span>
              <strong ref={valLineRef}>100%</strong>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
