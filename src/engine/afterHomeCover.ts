// The shared shell survives navigation, even if Home unmounts before the drawing finishes.
export function afterHomeCover(mount: () => void, delay: number) {
  const cover = document.querySelector("#top[data-portfolio-cover]:not([data-ready], [data-warm])");
  if (!cover) {
    mount();
    return;
  }

  let timer: number | undefined;
  let idle: number | undefined;
  const observer = new MutationObserver(() => {
    if (cover.isConnected && !cover.matches("[data-ready], [data-warm]")) return;
    observer.disconnect();
    timer = window.setTimeout(() => {
      if (typeof window.requestIdleCallback === "function") {
        idle = window.requestIdleCallback(mount, { timeout: 350 });
      } else {
        mount();
      }
    }, delay);
  });
  observer.observe(cover, { attributeFilter: ["data-ready", "data-warm"] });
  observer.observe(cover.closest("main") ?? document.body, { childList: true, subtree: true });

  return () => {
    observer.disconnect();
    window.clearTimeout(timer);
    if (idle !== undefined) window.cancelIdleCallback(idle);
  };
}
