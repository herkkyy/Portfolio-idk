// A sticky footer intersects the viewport even while covered by the page.
// Observe the moving bottom edge instead, before the user reaches it.
export function nearFooter(start: () => void, margin: number) {
  const edge = document.querySelector("[data-sheet-edge]");
  if (!edge || !("IntersectionObserver" in window)) {
    start();
    return () => {};
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    start();
  }, { rootMargin: `150% 0px ${margin}px` });
  observer.observe(edge);
  return () => observer.disconnect();
}
