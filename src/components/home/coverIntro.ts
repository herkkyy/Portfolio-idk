import { gsap } from "gsap";
import { waitForFrameRun } from "@/engine/frameReady";

function drawBandung(timeline: gsap.core.Timeline, drawing: SVGSVGElement, zoom: number) {
  const paths = drawing.querySelectorAll("path");
  timeline.set(paths, {
    attr: { pathLength: 100 }, strokeDasharray: 100, strokeDashoffset: 100, visibility: "hidden",
  }, 0);

  const ink = (part: string, start: number, duration: number, spread: number) => {
    const strokes = drawing.querySelectorAll(`[data-ink-part="${part}"] path`);
    timeline.to(strokes, {
      strokeDashoffset: 0, visibility: "visible", duration, stagger: { amount: spread }, ease: "sine.inOut",
    }, zoom + start);
  };

  // The first edge and spire must already cross the frame as the camera pulls back.
  timeline.to(paths[0], {
    strokeDashoffset: 0, visibility: "visible", duration: .94, ease: "sine.inOut",
  }, zoom - .55);
  ink("tower", -.47, .84, 1.02);
  ink("facade", .42, 1.08, .96);
  ink("wings", .88, 1.25, 1.37);
  ink("skyline", 1.04, 1.44, 2.08);
  ink("windows", 2.03, 1.04, 1.2);
  ink("palms", 2.18, 1.12, 1.36);
  ink("streets", 2.68, 1.12, 1.45);
  ink("fronds", 3.11, .96, 1.08);
  ink("ground", 3.38, 1.07, 1.12);
  ink("shadows", 3.61, .78, 1.08);
  ink("details", 3.93, .94, 1.03);
  timeline.set(paths, { clearProps: "strokeDasharray,strokeDashoffset,visibility" }, zoom + 5.95);
}

export function coverIntro(
  cover: HTMLElement, drawing: SVGSVGElement, name: HTMLElement, complete: () => void,
) {
  const full = cover.hasAttribute("data-first-visit");
  const lift = full ? 10.7 : .16;
  const timeline = gsap.timeline({ onComplete: complete });

  if (full) {
    const signature = cover.querySelector("[data-signature]");
    const line = cover.querySelector("[data-opening-line]")!;
    const study = cover.querySelector<SVGSVGElement>("[data-ink-study]")!;
    const [roof, arch, corner, eave] = study.querySelectorAll("path");
    const lead = parseFloat(getComputedStyle(roof).strokeDashoffset);
    const view = drawing.getAttribute("viewBox")!;
    const zoom = 4.28;
    let readyForZoom = false;
    cover.dataset.ink = "true";

    drawBandung(timeline, drawing, zoom);
    timeline
      .set(drawing, { opacity: 0, yPercent: 72, attr: { viewBox: "761 411 16 7.466667" } }, 0)
      .fromTo(roof, { strokeDashoffset: Number.isFinite(lead) ? lead : 100 },
        { strokeDashoffset: 0, duration: 3.1, ease: "sine.inOut" }, 0)
      .call(() => { cover.dataset.warm = "true"; }, [], .62)
      .to(arch, { strokeDashoffset: 0, duration: 2.65, ease: "sine.inOut" }, 1)
      .to(corner, { strokeDashoffset: 0, duration: 1.12, ease: "sine.inOut" }, 2.57)
      .to(eave, { strokeDashoffset: 0, duration: 1.24, ease: "power1.inOut" }, 2.98)
      .to(signature, { opacity: 0, duration: .64, ease: "sine.inOut" }, 2.88)
      .set(line, { opacity: 1 }, 1.08)
      .fromTo(line.querySelectorAll("span span"), { opacity: 0, yPercent: 58, filter: "blur(4px)" },
        { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: .7, stagger: .045, ease: "power3.out" }, 1.08)
      .call(() => {
        const fonts = Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 600))]);
        fonts.then(() => waitForFrameRun()).then(() => {
          readyForZoom = true;
          if (timeline.isActive()) timeline.timeScale(1);
        });
      }, [], 3.12)
      .call(() => { if (!readyForZoom) timeline.timeScale(.55); }, [], 3.62)
      .to([roof, arch, corner, eave], { opacity: 0, duration: .58, stagger: .14, ease: "sine.inOut" }, 3.8)
      .set(drawing, { opacity: 1 }, zoom)
      .to(drawing, { attr: { viewBox: view }, duration: lift - zoom,
        ease: (p: number) => (1 - .86 * (1 - p) ** 10 - .14 * (1 - p) ** 2) ** 2 }, zoom)
      .to(line, { opacity: 0, y: -10, duration: .58, ease: "sine.inOut" }, lift - .62);
  } else {
    cover.dataset.ink = "true";
    timeline.set(drawing, { opacity: 1, yPercent: 8 }, 0);
  }

  const duration = full ? 1.6 : .82;
  timeline
    .to(drawing, { yPercent: 0, duration, ease: "power3.out" }, lift)
    .fromTo(name, { yPercent: full ? 108 : 24, opacity: full ? 1 : 0 },
      { yPercent: 0, opacity: 1, duration, ease: "power3.out" }, lift);

  for (const [row, selector] of ["svg:first-child", "svg:last-child"].entries()) {
    const start = lift + (full ? row * .94 : row * .16);
    timeline.fromTo(name.querySelectorAll(selector), { "--unfold": 0 },
      { "--unfold": 1, duration: full ? 1.14 : .72, stagger: full ? .18 : .075, ease: "power3.out" }, start);
  }
  return timeline;
}
