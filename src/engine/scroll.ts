import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

let lenis: Lenis | null = null;
const listeners = new Set<(s: ScrollState) => void>();

export type ScrollState = { y: number; velocity: number; progress: number };
const state: ScrollState = { y: 0, velocity: 0, progress: 0 };

let initialized = false;
let stopped = false;
const animateScroll = (time: number) => { lenis?.raf(time * 1000); };

export function initScroll() {
  if (initialized) return;
  initialized = true;
  const native = matchMedia("(prefers-reduced-motion: reduce), (hover: none), (pointer: coarse)");
  // The default 250ms debounce can leave the old end of a reader in effect for the next wheel event.
  const measure = () => lenis?.resize();
  const content = new ResizeObserver(measure);
  const sync = () => {
    if (!native.matches) {
      startSmoothing();
      content.observe(document.body);
      addEventListener("resize", measure);
      return;
    }
    content.disconnect();
    removeEventListener("resize", measure);
    gsap.ticker.remove(animateScroll);
    lenis?.destroy();
    lenis = null;
    addEventListener("scroll", nativeTick, { passive: true });
  };
  native.addEventListener("change", sync);
  sync();
}

function startSmoothing() {
  if (lenis) return;
  removeEventListener("scroll", nativeTick);
  lenis = new Lenis({
    lerp: 0.12,
    autoRaf: false,
    autoResize: false,
    anchors: false,
  });
  if (stopped) lenis.stop();
  lenis.on("scroll", (l: Lenis) => {
    state.y = l.scroll;
    state.velocity = l.velocity;
    state.progress = l.limit > 0 ? l.scroll / l.limit : 0;
    ScrollTrigger.update();
    listeners.forEach((fn) => fn(state));
  });
  gsap.ticker.add(animateScroll);
}

function nativeTick() {
  const max = document.documentElement.scrollHeight - innerHeight;
  state.velocity = scrollY - state.y;
  state.y = scrollY;
  state.progress = max > 0 ? scrollY / max : 0;
  listeners.forEach((fn) => fn(state));
}

export const onScroll = (fn: (s: ScrollState) => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const scrollState = () => state;
export function stopScroll() {
  stopped = true;
  lenis?.stop();
}
export function startScroll() {
  stopped = false;
  lenis?.start();
}

export function resetScroll() {
  lenis?.resize();
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else scrollTo(0, 0);
  state.y = 0;
  state.velocity = 0;
}

export function scrollToTarget(target: string | HTMLElement | number) {
  if (lenis) {
    lenis.scrollTo(target, {
      duration: 0.85,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  } else if (typeof target === "number") {
    scrollTo({ top: target });
  } else {
    (typeof target === "string" ? document.querySelector(target) : target)?.scrollIntoView();
  }
}
