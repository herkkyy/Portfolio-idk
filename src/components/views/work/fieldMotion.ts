import { canBrowse } from "./workMotion";

interface Point {
  x: number;
  y: number;
}

interface Cell extends Point {
  index: number;
  row: number;
  column: number;
}

const zero = { x: 0, y: 0 };
const distance = (p: Point, q = zero) => Math.hypot(p.x - q.x, p.y - q.y);
const limit = (value: number, max: number) => Math.max(-max, Math.min(max, value));
const move = (x: number, y: number) => `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
const wrap = (n: number, count: number) => ((n % count) + count) % count;

// A projective transform keeps edges straight while adjacent tiles follow the same curve.
function projection(w: number, h: number, a: Point, b: Point, c: Point, d: Point) {
  const bx = b.x - d.x, by = b.y - d.y;
  const cx = c.x - d.x, cy = c.y - d.y;
  const sx = a.x - b.x - c.x + d.x, sy = a.y - b.y - c.y + d.y;
  const det = bx * cy - cx * by;
  const u = (sx * cy - sy * cx) / det;
  const v = (sy * bx - sx * by) / det;
  return `matrix3d(${((1 + u) * b.x - a.x) / w},${((1 + u) * b.y - a.y) / w},0,${u / w},
    ${((1 + v) * c.x - a.x) / h},${((1 + v) * c.y - a.y) / h},0,${v / h},
    0,0,1,0,${a.x},${a.y},0,1)`;
}

// Every repeated face belongs to the same anchor, including those across the wrap.
function faceAt(link: HTMLElement, index: number) {
  let face = link.children[index] as HTMLElement;
  if (!face) {
    face = link.children[0].cloneNode(true) as HTMLElement;
    face.querySelector("video")?.remove();
    face.setAttribute("aria-hidden", "true");
    link.appendChild(face);
  }
  face.hidden = false;
  return face;
}

export function attachField(
  stage: HTMLElement,
  grid: boolean,
  reduced: boolean,
  initial: number,
  select: (index: number) => void
) {
  const field = stage.querySelector<HTMLElement>("[data-work-field]")!;
  const preview = stage.querySelector<HTMLElement>("[data-preview]");
  const links = Array.from(field.querySelectorAll<HTMLAnchorElement>("[data-work-item]"));
  const count = links.length;
  const offset = { ...zero };
  const goal = { ...zero };
  const pointer = { ...zero };
  const gaze = { ...zero };
  let width = 0, height = 0, top = 0, left = 0;
  let tileWidth = 0, tileHeight = 0, stepX = 0, stepY = 0;
  let posterHeight = 0, posterY = 0, posterGoal = 0;
  let index = initial;
  let selected: Cell = { ...zero, row: 0, column: 0, index };
  let cells: Cell[] = [];
  let locked = true;
  let tracking = false;
  let influence = 0;
  let previousTime = 0, frame = 0;
  let drag: { id: number; start: Point; last: Point; time: number; velocity: Point } | null = null;
  let dragged = false;
  let touch = false;
  const idAt = (row: number, column: number) =>
    wrap(initial + row * (grid && width >= 900 ? 2 : 1) + column, count);
  const stagger = (row: number) => grid ? (wrap(row + 1, 3) - 1) * stepX / 3 : 0;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  let player: HTMLVideoElement | null = null;
  let panel: HTMLElement | null = null;
  let source: string | undefined;
  let timer = 0;

  function showReel(media: HTMLElement | null) {
    const src = media ? links[index].dataset.video : undefined;
    if (panel === media && src === source) return;
    window.clearTimeout(timer);
    player?.pause();
    player?.remove();
    player = null;
    source = src;
    panel = media;
    if (saveData || !media || !src) return;
    timer = window.setTimeout(() => {
      if (document.hidden || !canBrowse() || !media.isConnected) return;
      const video = document.createElement("video");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute("aria-hidden", "true");
      video.onplaying = () => video.toggleAttribute("data-playing", true);
      video.src = src;
      media.appendChild(video);
      player = video;
      video.play().catch(() => video.remove());
    }, grid ? 220 : 900);
  }

  function bend(face: HTMLElement, cell: Cell, origin: Cell) {
    const radius = 1.5 * stepX;
    const corner = (x: number, y: number) => {
      const warp = 1 + 0.52 * ((x / width) ** 2 + (y / height) ** 2);
      const dx = x * warp - gaze.x, dy = y * warp - gaze.y;
      const push = influence * .22 * Math.exp(-(dx * dx + dy * dy) / (radius * radius));
      return {
        x: x * warp + dx * push - origin.x + tileWidth / 2,
        y: y * warp + dy * push - origin.y + tileHeight / 2,
      };
    };
    const x0 = cell.x - tileWidth / 2, x1 = x0 + tileWidth;
    const y0 = cell.y - tileHeight / 2, y1 = y0 + tileHeight;
    face.style.transform = projection(tileWidth, tileHeight,
      corner(x0, y0), corner(x1, y0), corner(x0, y1), corner(x1, y1));
    const parallax = (p: number, cursor: number, size: number) =>
      limit(-p * .05 + limit((cursor - p) / radius, 1) * influence * 10, size * .055);
    face.style.setProperty("--pan", move(parallax(cell.x, gaze.x, tileWidth), parallax(cell.y, gaze.y, tileWidth * .75)));
    const visible = Math.min(1, ((width + tileWidth) / 2 - Math.abs(cell.x)) / tileWidth)
      * Math.min(1, ((height + tileHeight) / 2 - Math.abs(cell.y)) / tileHeight);
    const fraction = Math.max(0, visible);
    face.style.opacity = String(fraction * fraction * (3 - 2 * fraction));
  }

  function choose(next: number) {
    if (index === next) return;
    index = next;
    select(next);
  }

  function arrange() {
    if (reduced) {
      links.forEach((link, i) => link.children[0].toggleAttribute("data-work-current", index === i));
      return;
    }
    if (!stepY || !width || !height || !tileWidth || !tileHeight) return;
    const rows = Math.ceil(height / (2 * stepY)) + 1;
    const cols = grid ? Math.ceil(width / (2 * stepX)) + 1 : 0;
    const row = Math.round(-offset.y / stepY);
    const column = grid ? Math.round(-offset.x / stepX) : 0;
    const target = tracking ? pointer : zero;
    const groups: Cell[][] = links.map(() => []);
    let nearest = Infinity;
    let hit: Cell | undefined;
    cells = [];
    for (let r = row - rows; r <= row + rows; r++) {
      const y = offset.y + r * stepY;
      for (let c = column - cols; c <= column + cols; c++) {
        const x = offset.x + c * stepX + stagger(r);
        const cell = { x, y, row: r, column: c, index: idAt(r, c) };
        cells.push(cell);
        groups[cell.index].push(cell);
        const delta = distance(cell, target);
        if (delta < nearest) {
          nearest = delta;
          hit = cell;
        }
      }
    }
    if (hit && !locked) {
      choose(hit.index);
      selected = hit;
    }

    let activeFace: HTMLElement | null = null;
    for (const [i, group] of groups.entries()) {
      const link = links[i];
      group.sort((a, b) => distance(a) - distance(b));
      const primary = group[0];
      if (index === i) {
        selected = group.find((cell) => cell.row === selected.row && cell.column === selected.column) ?? primary;
      }
      const tx = grid ? primary.x - tileWidth / 2 : 0;
      link.style.transform = move(tx, primary.y - tileHeight / 2);
      link.style.zIndex = i === index ? "2" : "1";
      let visible = 0;
      for (const cell of group) {
        if (visible && (Math.abs(cell.x) > (width + tileWidth) / 2 + 24 || Math.abs(cell.y) > (height + tileHeight) / 2 + 24)) continue;
        const face = faceAt(link, visible++);
        if (cell === selected) activeFace = face;
        face.toggleAttribute("data-work-current", cell === selected);
        if (grid) bend(face, cell, primary);
        else face.style.transform = move(0, cell.y - primary.y);
      }
      for (let k = visible; k < link.children.length; k++) {
        const extra = link.children[k] as HTMLElement;
        extra.hidden = true;
        extra.removeAttribute("data-work-current");
      }
    }
    if (preview) {
      posterGoal = limit(selected.y, Math.max(0, (height - posterHeight) / 2 - 20));
      preview.style.transform = posterHeight ? move(0, posterY - posterHeight / 2) : "";
    }
    const settled = !drag && distance(goal, offset) < .6 && !document.hidden;
    const hover = tracking && activeFace?.matches(":hover");
    const play = settled && (!grid || hover || touch || links[index].matches(":focus-visible"));
    showReel(play ? (preview ?? activeFace)?.querySelector("[data-work-media]") ?? null : null);
  }

  function tick(now: number) {
    frame = 0;
    const dt = previousTime ? Math.min(50, now - previousTime) : 16.67;
    let moving = false;
    const damp = (value: number, target: number, duration: number) => {
      if (Math.abs(target - value) < 0.08) return target;
      moving = true;
      return target + (value - target) * Math.exp(-dt / duration);
    };
    offset.x = damp(offset.x, goal.x, 177);
    offset.y = damp(offset.y, goal.y, 177);
    if (grid) {
      gaze.x = damp(gaze.x, pointer.x, 130);
      gaze.y = damp(gaze.y, pointer.y, 130);
      const strength = tracking && !touch ? 1 / (1 + distance(goal, offset) / 40) : 0;
      influence = damp(influence * 100, strength * 100, 200) / 100;
    }
    posterY = damp(posterY, posterGoal, 127);
    arrange();
    moving ||= Boolean(posterHeight) && posterY !== posterGoal;
    previousTime = moving ? now : 0;
    if (moving) wake();
  }

  function wake() {
    if (reduced) arrange();
    else if (!frame) frame = requestAnimationFrame(tick);
  }

  function measure() {
    const bounds = field.getBoundingClientRect();
    width = field.clientWidth;
    height = field.clientHeight;
    top = bounds.top + height / 2;
    left = bounds.left + width / 2;
    tileWidth = links[0].offsetWidth;
    tileHeight = links[0].offsetHeight;
    const gap = grid ? Math.max(16, width * .015) : 0;
    stepX = grid ? tileWidth + gap : 0;
    stepY = tileHeight + gap;
    posterHeight = preview && getComputedStyle(preview).getPropertyValue("--follow").trim() === "1"
      ? preview.offsetHeight : 0;
    selected.column += index - idAt(selected.row, selected.column);
    offset.x = goal.x = -selected.column * stepX - stagger(selected.row);
    offset.y = goal.y = -selected.row * stepY;
    locked = true;
    arrange();
  }

  function focusCell(cell: Cell) {
    locked = true;
    tracking = false;
    selected = cell;
    choose(cell.index);
    goal.x = -cell.column * stepX - stagger(cell.row);
    goal.y = -cell.row * stepY;
    wake();
  }

  function focus(event: FocusEvent) {
    if (drag || !canBrowse()) return;
    const i = links.indexOf(event.target as HTMLAnchorElement);
    if (i < 0 || (touch && !links[i].matches(":focus-visible"))) return;
    const matches = cells.filter((cell) => cell.index === i);
    matches.sort((a, b) => distance(a, selected) - distance(b, selected));
    focusCell(matches[0] ?? { ...zero, row: 0, column: 0, index: i });
  }

  function key(event: KeyboardEvent) {
    if (!canBrowse(event)) return;
    const dx = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    const dy = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
    if (!dx && !dy) {
      if (event.key === "Enter" && document.activeElement === document.body) links[index].click();
      return;
    }
    event.preventDefault();
    touch = false;
    const row = selected.row + dy + (grid ? 0 : dx);
    const column = selected.column + (grid ? dx : 0);
    const i = reduced ? wrap(index + dx + dy, count) : idAt(row, column);
    links[i].focus({ preventScroll: !reduced });
    focusCell({ ...zero, row, column, index: i });
  }

  function point(event: MouseEvent) {
    return { x: grid ? event.clientX - left : 0, y: event.clientY - top };
  }

  function track(event: MouseEvent) {
    Object.assign(pointer, point(event));
    tracking = Math.abs(pointer.x) < width / 2 && Math.abs(pointer.y) < height / 2;
    locked = !tracking;
    wake();
  }

  function wheel(event: WheelEvent) {
    if (event.ctrlKey || !canBrowse()) return;
    event.preventDefault();
    const factor = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1;
    goal.x -= grid ? event.deltaX * factor : 0;
    goal.y -= (event.deltaY || (!grid ? event.deltaX : 0)) * factor;
    track(event);
    locked = false;
  }

  function down(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0 || !canBrowse()) return;
    dragged = false;
    touch = event.pointerType === "touch";
    if (reduced) return;
    showReel(null);
    const start = point(event);
    drag = { id: event.pointerId, start, last: start, velocity: { ...zero }, time: event.timeStamp };
    Object.assign(goal, offset);
  }

  function movePointer(event: PointerEvent) {
    if (!drag) {
      if (event.pointerType === "touch" || !canBrowse()) return;
      if (reduced) {
        const link = (event.target as Element).closest("a");
        if (link && links.includes(link)) {
          choose(links.indexOf(link));
          arrange();
        }
      } else {
        track(event);
      }
      return;
    }
    if (event.pointerId !== drag.id) return;
    const next = point(event);
    if (!dragged && distance(next, drag.start) < 6) return;
    if (!dragged) {
      clearSelection();
      stage.setPointerCapture(drag.id);
      stage.dataset.dragging = "";
    }
    dragged = true;
    locked = tracking = false;
    const dt = Math.max(8, event.timeStamp - drag.time);
    for (const axis of ["x", "y"] as const) {
      const delta = next[axis] - drag.last[axis];
      drag.velocity[axis] = 0.45 * drag.velocity[axis] + 0.55 * delta / dt;
      goal[axis] += delta;
      offset[axis] = goal[axis];
    }
    drag.last = next;
    drag.time = event.timeStamp;
    wake();
  }

  function clearSelection() {
    if (document.activeElement instanceof HTMLAnchorElement && links.includes(document.activeElement)) {
      document.activeElement.blur();
    }
  }

  function up(event: PointerEvent) {
    if (event.pointerId !== drag?.id) return;
    if (dragged && event.type === "pointerup" && event.timeStamp - drag.time < 100) {
      goal.x += limit(drag.velocity.x * 155, width * 0.6);
      goal.y += limit(drag.velocity.y * 155, height * 0.7);
      wake();
    }
    drag = null;
    delete stage.dataset.dragging;
    wake();
  }

  function leave() {
    if (drag) return;
    tracking = false;
    locked = true;
    wake();
  }

  // The app router listens on document capture. Stop an exploratory tap before it reaches that listener.
  function click(event: MouseEvent) {
    const target = event.target;
    if (!(target instanceof Element) || !stage.contains(target) || !event.detail) return;
    const i = links.indexOf(target.closest("a") as HTMLAnchorElement);
    if (!dragged && (i < 0 || grid || !touch || index === i)) return;
    event.preventDefault();
    event.stopPropagation();
    if (!dragged) {
      const face = target.closest<HTMLElement>("[data-work-face]")!;
      const rect = face.getBoundingClientRect();
      const y = rect.top + rect.height / 2 - top;
      const cell = cells.find((candidate) => candidate.index === i && Math.abs(candidate.y - y) < 2);
      focusCell(cell ?? { ...zero, index: i, row: 0, column: 0 });
    }
    dragged = false;
  }

  const controller = new AbortController();
  const { signal } = controller;
  const resize = new ResizeObserver(measure);
  document.addEventListener("visibilitychange", wake, { signal });
  measure();
  resize.observe(field);
  resize.observe(links[0]);
  if (!reduced) stage.addEventListener("wheel", wheel, { passive: false, signal });
  stage.addEventListener("focusin", focus, { signal });
  stage.addEventListener("pointerdown", down, { signal });
  stage.addEventListener("pointermove", movePointer, { signal });
  stage.addEventListener("pointerleave", leave, { signal });
  window.addEventListener("pointerup", up, { signal });
  window.addEventListener("pointercancel", up, { signal });
  window.addEventListener("click", click, { signal, capture: true });
  window.addEventListener("keydown", key, { signal });

  return () => {
    showReel(null);
    controller.abort();
    resize.disconnect();
    cancelAnimationFrame(frame);
    for (const link of links) {
      while (link.children.length > 1) link.lastElementChild!.remove();
      link.style.removeProperty("transform");
      (link.children[0] as HTMLElement).removeAttribute("style");
    }
    if (preview) preview.style.removeProperty("transform");
  };
}
