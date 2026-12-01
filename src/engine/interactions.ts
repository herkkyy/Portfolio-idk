import { gsap } from "gsap";
import { ease, isTouch, prefersReducedMotion } from "./env";
import { onScroll } from "./scroll";

export function initMagnetic(root: ParentNode = document): () => void {
  if (isTouch() || prefersReducedMotion()) return () => {};
  const offs: (() => void)[] = [];

  root.querySelectorAll<HTMLElement>("[data-fill]").forEach((btn) => {
    const fill = btn.querySelector<HTMLElement>(".btn-fill__bg");
    if (!fill) return;
    const pos = (e: PointerEvent) => {
      const r = btn.getBoundingClientRect();
      return `${e.clientX - r.left}px ${e.clientY - r.top}px`;
    };
    const enter = (e: PointerEvent) => {
      const at = pos(e);
      gsap.killTweensOf(fill);
      gsap.set(fill, { clipPath: `circle(0% at ${at})` });
      btn.classList.add("is-filled");
      gsap.to(fill, {
        clipPath: `circle(150% at ${at})`,
        duration: 0.48,
        ease: ease.soft,
      });
    };
    const leave = (e: PointerEvent) => {
      const at = pos(e);
      btn.classList.remove("is-filled");
      gsap.killTweensOf(fill);
      gsap.to(fill, {
        clipPath: `circle(0% at ${at})`,
        duration: 0.4,
        ease: ease.soft,
      });
    };
    const focus = () => {
      btn.classList.add("is-filled");
      gsap.set(fill, { clipPath: "circle(150% at 50% 50%)" });
    };
    const blur = () => {
      btn.classList.remove("is-filled");
      gsap.set(fill, { clipPath: "circle(0% at 50% 50%)" });
    };
    btn.addEventListener("pointerenter", enter);
    btn.addEventListener("pointerleave", leave);
    btn.addEventListener("focus", focus);
    btn.addEventListener("blur", blur);
    offs.push(() => {
      btn.removeEventListener("pointerenter", enter);
      btn.removeEventListener("pointerleave", leave);
      btn.removeEventListener("focus", focus);
      btn.removeEventListener("blur", blur);
    });
  });

  return () => offs.forEach((fn) => fn());
}

let follower: HTMLElement | null = null;
export function initCursor() {
  if (follower || isTouch() || prefersReducedMotion()) return;
  follower = document.getElementById("cursor");
  if (!follower) return;
  const label = follower.querySelector<HTMLElement>("[data-cursor-label]");
  const x = gsap.quickTo(follower, "x", { duration: 0.35, ease: "power3.out" });
  const y = gsap.quickTo(follower, "y", { duration: 0.35, ease: "power3.out" });
  let lastX = -100;
  let lastY = -100;

  const syncTarget = (el: Element | null) => {
    const target = (el as HTMLElement | null)?.closest?.<HTMLElement>("[data-cursor]");
    const text = target?.dataset.cursor || "";
    follower!.classList.toggle("is-active", !!text);
    if (label && label.textContent !== text) label.textContent = text;
  };

  addEventListener(
    "pointermove",
    (e) => {
      lastX = e.clientX;
      lastY = e.clientY;
      x(lastX);
      y(lastY);
      syncTarget(e.target as Element);
    },
    { passive: true }
  );

  onScroll(() => {
    if (lastX >= 0) syncTarget(document.elementFromPoint(lastX, lastY));
  });

  document.addEventListener("pointerleave", () =>
    follower!.classList.remove("is-active")
  );
  follower.classList.add("is-ready");
}
