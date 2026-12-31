import { useEffect, useState, type RefObject } from "react";

export function useScrollPreview(
  root: RefObject<HTMLElement | null>,
  selector: string,
  query: string
) {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const nodes = Array.from(root.current?.querySelectorAll(selector) ?? []);
    const mode = matchMedia(query);
    const ratios = new Map<Element, number>();
    let pending: number | null = null;
    let timer = 0;

    const choose = (index: number | null) => {
      if (pending === index) return;
      pending = index;
      window.clearTimeout(timer);
      setActive(null);
      // Skip cards passed during a fast swipe without starting a media request.
      if (index !== null) timer = window.setTimeout(() => setActive(index), 130);
    };

    const observer = new IntersectionObserver((entries) => {
      if (!mode.matches) return;
      for (const entry of entries) ratios.set(entry.target, entry.intersectionRatio);
      let best: number | null = null;
      let score = 0;
      for (const [index, node] of nodes.entries()) {
        const ratio = ratios.get(node) ?? 0;
        if (ratio < 0.35) continue;
        const rect = node.getBoundingClientRect();
        const distance = Math.abs(rect.top + rect.height / 2 - innerHeight / 2);
        const rank = ratio - 0.3 * distance / innerHeight;
        if (rank > score) {
          best = index;
          score = rank;
        }
      }
      choose(best);
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });

    const observe = () => {
      observer.disconnect();
      ratios.clear();
      choose(null);
      if (mode.matches) nodes.forEach(node => observer.observe(node));
    };
    observe();
    mode.addEventListener("change", observe);
    return () => {
      mode.removeEventListener("change", observe);
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [root, selector, query]);

  return active;
}
