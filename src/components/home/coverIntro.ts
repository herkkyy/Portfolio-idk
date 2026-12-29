import { gsap } from "gsap";
import { waitForFrameRun } from "@/engine/frameReady";

export function coverIntro(
  cover: HTMLElement, drawing: SVGSVGElement, name: HTMLElement,
  strokes: SVGPathElement[], complete: () => void,
) {
  const full = cover.hasAttribute("data-first-visit");
  const lift = full ? 10.7 : .16;
  const timeline = gsap.timeline({ onComplete: complete });
  const signature = cover.querySelector("[data-signature]");
  const line = cover.querySelector("[data-opening-line]")!;

  if (full) {
    const lead = Math.max(60, parseFloat(getComputedStyle(strokes[0]).strokeDashoffset) || 99.6);
    const lengths = strokes.map(path => path.pathLength.baseVal || path.getTotalLength() + 1);
    const length = (i: number) => lengths[i];
    const [roof, spire, ...details] = strokes;
    const view = drawing.getAttribute("viewBox")!;
    const narrow = cover.clientWidth < cover.clientHeight;
    let readyForZoom = false;
    cover.dataset.ink = "true";
    timeline
      .set(strokes, { strokeDasharray: length, strokeDashoffset: length }, 0)
      .set(strokes, { visibility: "hidden" }, 0)
      .set(drawing, { opacity: 1, yPercent: 72, attr: { viewBox: narrow ? "680 360 140 126" : "633 348 234 162" } }, 0)
      .fromTo(roof, { strokeDashoffset: lead }, {
        visibility: "visible", strokeDashoffset: 0, duration: 7.05,
        ease: (p: number) => .52 * p + .24 * (1 - Math.cos(Math.PI * p)),
      }, 0)
      .call(() => { cover.dataset.warm = "true"; }, [], .62)
      .to(spire, { visibility: "visible", strokeDashoffset: 0, duration: 2.82, ease: "power1.inOut" }, 4.73)
      .to(signature, { opacity: 0, duration: .68, ease: "sine.inOut" }, 2.86)
      .set(line, { opacity: 1 }, 3.34)
      .fromTo(line.querySelectorAll("span span"), { opacity: 0, yPercent: 58, filter: "blur(4px)" },
        { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: .7, stagger: .045, ease: "power3.out" }, 3.34)
      .call(() => {
        const fonts = Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 600))]);
        fonts.then(() => waitForFrameRun()).then(() => {
          readyForZoom = true;
          if (timeline.isActive()) timeline.timeScale(1);
        });
      }, [], 5.06)
      // Keep drawing even if the camera needs to wait for a busy device.
      .call(() => { if (!readyForZoom) timeline.timeScale(.55); }, [], 5.44)
      .to(drawing, { attr: { viewBox: view }, duration: 2.18, ease: "power2.inOut" }, 6.33)
      .to(details, { visibility: "visible", strokeDashoffset: 0, duration: 1.06, stagger: { amount: 2.84 }, ease: "power1.inOut" }, 6.53)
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
