"use client";

import { useCallback, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePage } from "@/engine/next";
import { prefersReducedMotion } from "@/engine/env";
import type { SiteDictionary } from "@/data/types";

gsap.registerPlugin(ScrollTrigger);

const WINDING_PATH =
  "M 32 16 C 58 95, 6 175, 32 255 C 58 335, 6 415, 32 495 C 58 575, 12 640, 32 700";

export function ProcessBand({ dict }: { dict: SiteDictionary }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const strokeRef = useRef<SVGPathElement>(null);
  const riderRef = useRef<SVGCircleElement>(null);

  const setup = useCallback(() => {
    const wrap = wrapRef.current;
    const stroke = strokeRef.current;
    const rider = riderRef.current;
    if (!wrap || !stroke || !rider) return;

    const steps = [...wrap.querySelectorAll<HTMLElement>(".process-step")];
    if (prefersReducedMotion()) {
      steps.forEach((s) => s.classList.add("is-lit"));
      return;
    }

    const total = stroke.getTotalLength();
    gsap.set(stroke, { strokeDasharray: total, strokeDashoffset: total });
    steps[0]?.classList.add("is-lit");

    const st = ScrollTrigger.create({
      trigger: wrap,
      start: "top 72%",
      end: "bottom 58%",
      scrub: 0.45,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        stroke.style.strokeDashoffset = String(total * (1 - p));
        const pt = stroke.getPointAtLength(total * p);
        rider.setAttribute("cx", String(pt.x));
        rider.setAttribute("cy", String(pt.y));

        steps.forEach((step, idx) => {
          const threshold = idx / Math.max(1, steps.length - 0.55);
          step.classList.toggle("is-lit", p >= threshold - 0.04);
        });
      },
    });

    return () => st.kill();
  }, []);

  usePage(setup);

  return (
    <section id="process" className="band band--cobalt process-band">
      <div className="band-head">
        <h2 className="band-title" data-split="lines">
          {dict.processHeading}
        </h2>
        <p className="band-meta">{dict.processSub}</p>
      </div>

      <div ref={wrapRef} className="process-stage-wrap">
        <div className="process-rail" aria-hidden="true">
          <svg
            viewBox="0 0 64 716"
            preserveAspectRatio="none"
            className="process-svg"
          >
            <path
              d={WINDING_PATH}
              fill="none"
              stroke="rgba(243,240,231,0.26)"
              strokeWidth="2"
              strokeDasharray="5 6"
            />
            <path
              ref={strokeRef}
              d={WINDING_PATH}
              fill="none"
              stroke="#f3f0e7"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <circle
              ref={riderRef}
              cx="32"
              cy="16"
              r="6.5"
              fill="#ff5b2e"
              stroke="#f3f0e7"
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="process-steps">
          {dict.processStages.map((stage) => (
            <article key={stage.num} className="process-step">
              <span className="process-step__num">{stage.num}</span>
              <div>
                <h3 className="process-step__title">{stage.title}</h3>
                <p className="process-step__detail">{stage.detail}</p>
              </div>
              <span className="process-step__artifact">{stage.artifact}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
