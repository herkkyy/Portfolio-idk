import { gsap } from "gsap";
import { ease, isTouch, prefersReducedMotion } from "./env";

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

  // S&B tools__field spring repulsion on stack chips across /about & /record
  root.querySelectorAll<HTMLElement>("[data-stack-field]").forEach((field) => {
    const chips = [...field.querySelectorAll<HTMLElement>(".stack-pill")].map(
      (el) => ({ el, x: 0, y: 0, vx: 0, vy: 0 })
    );
    if (!chips.length) return;
    let ptr: { x: number; y: number } | null = null;
    let inView = false;

    const io = new IntersectionObserver(([ent]) => {
      inView = ent.isIntersecting;
    });
    io.observe(field);

    const onMove = (e: PointerEvent) => {
      ptr = { x: e.clientX, y: e.clientY };
    };
    const onLeave = () => {
      ptr = null;
    };
    field.addEventListener("pointermove", onMove, { passive: true });
    field.addEventListener("pointerleave", onLeave);

    const tick = (_t: number, deltaMs: number) => {
      if (!inView) return;
      const step = Math.min(deltaMs / 1000, 0.033) * 60;
      for (const c of chips) {
        let fx = -c.x * 0.12;
        let fy = -c.y * 0.12;
        if (ptr) {
          const r = c.el.getBoundingClientRect();
          const cx = r.left + r.width * 0.5;
          const cy = r.top + r.height * 0.5;
          const dx = cx - ptr.x;
          const dy = cy - ptr.y;
          const dist = Math.hypot(dx, dy) || 1;
          const radius = 128;
          if (dist < radius) {
            const push = Math.pow(1 - dist / radius, 2) * 5.2;
            fx += (dx / dist) * push;
            fy += (dy / dist) * push;
          }
        }
        c.vx = (c.vx + fx * step) * 0.8;
        c.vy = (c.vy + fy * step) * 0.8;
        c.x += c.vx * step;
        c.y += c.vy * step;
        if (Math.abs(c.x) < 0.05 && Math.abs(c.y) < 0.05 && !ptr) {
          c.x = 0;
          c.y = 0;
          c.el.style.transform = "";
        } else {
          c.el.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(
            1
          )}px, 0) rotate(${(c.vx * 0.65).toFixed(1)}deg)`;
        }
      }
    };

    gsap.ticker.add(tick);
    offs.push(() => {
      gsap.ticker.remove(tick);
      io.disconnect();
      field.removeEventListener("pointermove", onMove);
      field.removeEventListener("pointerleave", onLeave);
      chips.forEach((c) => {
        c.el.style.transform = "";
      });
    });
  });

  return () => offs.forEach((fn) => fn());
}

export function initCursor() {
  // Native OS pointer preserved; autonomous studio cursors run via <AssistantCursors />
}
