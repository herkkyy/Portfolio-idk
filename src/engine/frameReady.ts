// Sample just before a reveal, after the work that can stall the main thread.
export function waitForFrameRun(timeoutMs = 650) {
  return new Promise<void>(resolve => {
    let previous = 0, count = 0, frame = 0;
    const done = () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      resolve();
    };
    const sample = (time: number) => {
      const gap = time - previous;
      previous = time;
      count = gap > 0 && gap <= 25 ? count + 1 : 0;
      if (count >= 5 || document.hidden) done();
      else frame = requestAnimationFrame(sample);
    };
    const timer = window.setTimeout(done, timeoutMs);
    frame = requestAnimationFrame(sample);
  });
}

const scenes = new Set<Promise<void>>();

// The static artwork can take over if the driver never presents a frame.
export function waitForFirstPaint() {
  let release!: () => void;
  const paint = new Promise<void>(resolve => { release = resolve; });
  scenes.add(paint);
  function finish() {
    if (!scenes.delete(paint)) return;
    clearTimeout(timer);
    release();
  }
  const timer = window.setTimeout(finish, 1500);
  return finish;
}

export async function waitForSurface(timeoutMs: number, fresh = false) {
  const images = [...document.querySelectorAll<HTMLImageElement>(
    'img[data-critical], [data-intro] img, main img[fetchpriority="high"], [data-record-emblem] img, main img:not([loading="lazy"])'
  )].filter(img => img.getBoundingClientRect().top < innerHeight * 1.5);
  const loaded = new Promise<void>(resolve => {
    if (!fresh || document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true });
  });
  const assets = Promise.allSettled([loaded, document.fonts.ready, ...images.map(img => img.decode())]);
  let timer: number | undefined;
  const timeout = new Promise<void>(resolve => { timer = window.setTimeout(resolve, timeoutMs); });
  // Give the incoming view a paint to register its visible 3D objects.
  const graphics = new Promise<void>(resolve => requestAnimationFrame(() => {
    requestAnimationFrame(() => { Promise.all(scenes).then(() => resolve()); });
  }));
  await Promise.race([Promise.all([assets, graphics]), timeout]);
  clearTimeout(timer);
}
