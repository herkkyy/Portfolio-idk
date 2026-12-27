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

// Every repeated face belongs to the same anchor, including those across the wrap.
function faceAt(link: HTMLElement, index: number) {
  let face = link.children[index] as HTMLElement;
  if (!face) {
    face = link.children[0].cloneNode(true) as HTMLElement;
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
  let previousTime = 0, frame = 0;
  let drag: { id: number; start: Point; last: Point; time: number; velocity: Point } | null = null;
  let dragged = false;
  let touch = false;
  const idAt = (row: number, column: number) =>
    wrap(initial + row * (grid && width >= 900 ? 2 : 1) + column, count);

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
    if (!stepY) return;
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
        const x = offset.x + c * stepX;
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
        face.toggleAttribute("data-work-current", cell === selected);
        const translate = move(cell.x - primary.x, cell.y - primary.y);
        if (!grid) {
          face.style.transform = translate;
          continue;
        }
        const nx = (cell.x - gaze.x * 0.5) / width;
        const ny = (cell.y - gaze.y * 0.5) / height;
        const proximity = Math.max(0, 1 - distance(cell, gaze) / (stepX * 1.25));
        const size = 1.01 + proximity * 0.045 - Math.min(0.13, Math.hypot(nx, ny) * 0.145);
        face.style.transform = `${translate} perspective(980px) rotateX(${(ny * 13).toFixed(2)}deg) rotateY(${(-nx * 19).toFixed(2)}deg) scale(${size.toFixed(4)})`;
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
    offset.x = damp(offset.x, goal.x, 118);
    offset.y = damp(offset.y, goal.y, 118);
    gaze.x = damp(gaze.x, tracking ? pointer.x : 0, 94);
    gaze.y = damp(gaze.y, tracking ? pointer.y : 0, 94);
    posterY = damp(posterY, posterGoal, 85);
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
    stepX = grid ? tileWidth * 1.145 : 0;
    stepY = tileHeight + (grid ? tileWidth * 0.14 : 0);
    posterHeight = preview && getComputedStyle(preview).getPropertyValue("--follow").trim() === "1"
      ? preview.offsetHeight : 0;
    selected.column += index - idAt(selected.row, selected.column);
    offset.x = goal.x = (grid && width >= 1120 ? -stepX / 2 : 0) - selected.column * stepX;
    offset.y = goal.y = -selected.row * stepY;
    locked = true;
    arrange();
  }

  function focusCell(cell: Cell) {
    locked = true;
    tracking = false;
    selected = cell;
    choose(cell.index);
    goal.x = -cell.column * stepX;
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
    controller.abort();
    resize.disconnect();
    cancelAnimationFrame(frame);
    for (const link of links) {
      while (link.children.length > 1) link.lastElementChild!.remove();
      link.style.removeProperty("transform");
      (link.children[0] as HTMLElement).style.removeProperty("transform");
    }
    if (preview) preview.style.removeProperty("transform");
  };
}
