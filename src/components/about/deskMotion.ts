function pieces(anchor: HTMLElement) {
  return Array.from(anchor.parentElement!.querySelectorAll<HTMLElement>("[data-slot]"))
    .filter(slot => slot !== anchor);
}

export function makeRoom(anchor: HTMLElement) {
  for (const slot of pieces(anchor)) {
    const x = anchor.offsetLeft - slot.offsetLeft;
    const y = anchor.offsetTop - slot.offsetTop;
    const fraction = Math.min(.4, 220 / (Math.hypot(x, y) || 1));
    slot.style.setProperty("--shift", `${x * fraction}px ${y * fraction * .6}px`);
  }
}

export function holdPiece(trigger: HTMLElement) {
  const piece = trigger.parentElement!;
  const slot = piece.parentElement!;
  const box = slot.getBoundingClientRect();
  const others = pieces(slot).map(neighbor => {
    const bounds = neighbor.getBoundingClientRect();
    const dx = neighbor.offsetLeft - slot.offsetLeft;
    const dy = neighbor.offsetTop - slot.offsetTop;
    const width = (box.width + bounds.width) / 2;
    const height = (box.height + bounds.height) / 2;
    const overlap = Math.max(0, Math.min(width - Math.abs(dx), height - Math.abs(dy)));
    return {
      element: neighbor.querySelector<HTMLElement>("[data-object]")!,
      dx, dy, width, height, overlap,
    };
  });

  let x = 0, y = 0, targetX = 0, targetY = 0, velocity = 0;
  let frame = 0, last = 0;
  function follow(now: number) {
    const steps = last ? Math.min(3, (now - last) / (1000 / 60)) : 1;
    last = now;
    const delta = (targetX - x) * (1 - .82 ** steps);
    x += delta;
    y += (targetY - y) * (1 - .82 ** steps);
    velocity += (delta / (steps || 1) - velocity) * (1 - .8 ** steps);
    piece.style.translate = `${x}px ${y}px`;
    piece.style.rotate = `${3.5 * Math.tanh(velocity / 18)}deg`;
    for (const other of others) {
      const dx = other.dx - x, dy = other.dy - y;
      const depth = Math.min(other.width - Math.abs(dx), other.height - Math.abs(dy));
      const push = Math.max(0, Math.min(90, depth - other.overlap - 6)) / (Math.hypot(dx, dy) || 1);
      other.element.style.translate = `${dx * push}px ${dy * push}px`;
      other.element.style.rotate = `${dx * push * .012}deg`;
    }
    const moving = Math.abs(x - targetX) + Math.abs(y - targetY) + Math.abs(velocity) > .05;
    frame = moving ? requestAnimationFrame(follow) : 0;
  }
  piece.dataset.dragging = "true";
  return {
    move(dx: number, dy: number) {
      targetX = dx;
      targetY = dy;
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(follow);
      }
    },
    release() {
      cancelAnimationFrame(frame);
      delete piece.dataset.dragging;
      for (const node of [piece, ...others.map(other => other.element)]) {
        node.style.removeProperty("translate");
        node.style.removeProperty("rotate");
      }
    },
  };
}
