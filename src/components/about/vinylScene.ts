import {
  AmbientLight, BoxGeometry, CanvasTexture, CircleGeometry, CylinderGeometry, DirectionalLight,
  ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshPhongMaterial, PerspectiveCamera, Scene,
  Shape, SRGBColorSpace, WebGPURenderer, type BufferGeometry, type Material,
} from "three/webgpu";

export type Playback = {
  status: "playing" | "recent" | "loading" | "unavailable";
  track?: { art?: string; progressMs?: number; durationMs?: number };
};

export type Player = {
  canvas: HTMLCanvasElement;
  backend: "webgpu" | "webgl2";
  show: (active: boolean) => void;
  face: (display: HTMLElement, focused: boolean) => void;
  lean: (x: number, y: number) => void;
  play: (music: Playback) => void;
  dispose: () => void;
};

function texture(size: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = size;
  draw(sheet.getContext("2d")!);
  const map = new CanvasTexture(sheet);
  map.colorSpace = SRGBColorSpace;
  return map;
}

function recordFace() {
  return texture(768, ctx => {
    ctx.translate(384, 384);
    const reflection = ctx.createConicGradient(-.52, 0, 0);
    ["#171719", "#242426", "#363638", "#222224", "#171719"].forEach((color, index) => {
      reflection.addColorStop(index / 8, color);
      reflection.addColorStop(.5 + index / 8, color);
    });
    ctx.fillStyle = reflection;
    ctx.fillRect(-384, -384, 768, 768);
    for (let r = 132; r < 383; r += 4) {
      const band = (r - 132) % 40 === 0;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.lineWidth = band ? 3 : 1;
      ctx.strokeStyle = band ? "#08080a" : "#ffffff0c";
      ctx.stroke();
      if (band) {
        ctx.beginPath();
        ctx.arc(0, 0, r + 2, 0, Math.PI * 2);
        ctx.strokeStyle = "#ffffff75";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  });
}

function label(ctx: CanvasRenderingContext2D, image?: HTMLImageElement) {
  ctx.fillStyle = "#efeeea";
  ctx.fillRect(0, 0, 384, 384);
  if (image) return ctx.drawImage(image, 0, 0, 384, 384);
  ctx.textAlign = "center";
  ctx.fillStyle = "#1a1918";
  ctx.font = "900 72px Arial";
  ctx.fillText("herky.", 192, 133);
  ctx.font = "bold 22px monospace";
  ctx.fillText("BANDUNG  •  ID", 192, 293);
}

function plate(width: number, height: number, radius: number, depth: number) {
  const x = width / 2, y = height / 2;
  const path = new Shape();
  path.moveTo(x - radius, -y);
  path.quadraticCurveTo(x, -y, x, -y + radius);
  path.lineTo(x, y - radius);
  path.quadraticCurveTo(x, y, x - radius, y);
  path.lineTo(radius - x, y);
  path.quadraticCurveTo(-x, y, -x, y - radius);
  path.lineTo(-x, radius - y);
  path.quadraticCurveTo(-x, -y, radius - x, -y);
  path.closePath();
  return new ExtrudeGeometry(path, { depth, bevelThickness: 1, bevelSize: 1, bevelSegments: 2, curveSegments: 6 });
}

function grooveAngle(radius: number) {
  const distance = Math.hypot(322, 102);
  const armLength = 270;
  const cosine = (distance ** 2 + armLength ** 2 - radius ** 2) / (2 * distance * armLength);
  return Math.acos(Math.min(1, cosine)) - Math.atan2(322, 102);
}

function spring(position: number) {
  let velocity = 0;
  return {
    position,
    step(target: number, stiffness: number, dt: number) {
      velocity += ((target - this.position) * stiffness ** 2 - 2 * stiffness * velocity) * dt;
      this.position += velocity * dt;
      return Math.abs(velocity) + Math.abs(target - this.position) > .0001;
    },
  };
}

export async function createPlayer(fallback: () => void): Promise<Player> {
  const canvas = document.createElement("canvas");
  const forceWebGL = !("gpu" in navigator) || !navigator.gpu;
  if (forceWebGL && !canvas.getContext("webgl2", { alpha: true, antialias: true })) {
    throw new Error("No graphics context");
  }
  const renderer = new WebGPURenderer({ canvas, alpha: true, antialias: true, forceWebGL });
  let disposed = false;
  renderer.onDeviceLost = () => { if (!disposed) fallback(); };
  await renderer.init();
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));

  const scene = new Scene();
  const camera = new PerspectiveCamera(20, 1 / .9, 10, 5000);
  const key = new DirectionalLight(0xffffff, 1.1);
  const rim = new DirectionalLight(0xebeeff, 1.6);
  const fill = new AmbientLight(0xffffff, 1.8);
  rim.position.set(.35, 1, -.55);
  scene.add(fill, key, rim);

  const chrome = new MeshPhongMaterial({ color: 0x737478, specular: 0xffffff, shininess: 24 });
  const metal = new MeshPhongMaterial({ color: 0xaaaeb5, specular: 0xb8bbc0, shininess: 16 });
  const graphite = new MeshPhongMaterial({ color: 0x171719, specular: 0x3f3f43, shininess: 50 });
  const rubber = new MeshPhongMaterial({ color: 0x080809, specular: 0x131315, shininess: 28 });
  const shadow = new MeshBasicMaterial({ transparent: true, opacity: .22, color: 0x101014, depthWrite: false });
  const grooves = recordFace();
  const print = texture(384, label);
  const face = new MeshBasicMaterial({ map: grooves });
  const art = new MeshBasicMaterial({ map: print });
  const base = new Group();
  scene.add(base);
  function mesh(parent: Group, geo: BufferGeometry, material: Material, x: number, y: number, z: number) {
    const m = new Mesh(geo, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function drum(x: number, y: number, z: number, radius: number, height: number, material: Material) {
    mesh(base, new CylinderGeometry(radius * .99, radius, height, radius > 60 ? 128 : 36),
      material, x, y, z).rotation.x = Math.PI / 2;
  }
  mesh(base, plate(576, 520, 13, 29), graphite, 0, 0, -34);
  mesh(base, plate(562, 506, 8, 5), metal, 0, 0, -5);
  mesh(base, plate(554, 136, 12, 2), rubber, 0, -183, 1);
  for (const x of [-273, 273]) {
    drum(x, 245, 1.5, 2.9, 2, rubber);
    drum(x, -245, 1.5, 2.9, 2, rubber);
  }

  drum(-105, 81, 2, 173, 1, shadow);
  drum(-108, 84, 5, 173, 8, rubber);
  drum(-108, 84, 11, 172, 5, chrome);
  drum(-108, 84, 15, 168, 4, graphite);
  mesh(base, new CircleGeometry(167, 128), face, -108, 84, 17.2);
  const disc = mesh(base, new CircleGeometry(57, 80), art, -108, 84, 17.5);
  drum(-108, 84, 21, 4, 8, chrome);

  drum(215, 184, 2, 28, 2, shadow);
  drum(214, 186, 6, 26, 9, chrome);
  drum(214, 186, 17, 23, 15, rubber);
  drum(214, 186, 29, 17, 12, chrome);
  drum(214, 186, 37, 14, 5, graphite);
  drum(214, -43, 4, 6, 5, rubber);
  mesh(base, new BoxGeometry(7, 16, 9), graphite, 214, -40, 10);
  const arm = new Group();
  base.add(arm);
  arm.position.set(214, 186, 40);
  arm.rotation.order = "ZYX";
  mesh(arm, new CylinderGeometry(3, 3, 292, 16), chrome, 0, -104, 0);
  mesh(arm, new CylinderGeometry(13, 13, 26, 24), rubber, 0, 46, 0);
  mesh(arm, new CylinderGeometry(13.4, 13.4, 10, 24), chrome, 0, 48, 0);
  mesh(arm, new BoxGeometry(13, 34, 10), graphite, 0, -257, -4);
  mesh(arm, new BoxGeometry(10, 12, 8), rubber, 0, -267, -11);
  mesh(arm, new CylinderGeometry(1, 1, 8, 8), chrome, 0, -270, -18).rotation.x = Math.PI / 2;
  mesh(arm, new BoxGeometry(16, 2, 3), chrome, -11, -250, 1);

  camera.position.z = 337.5 / Math.tan(camera.fov * Math.PI / 360);
  camera.updateMatrixWorld();
  try {
    await renderer.compileAsync(scene, camera);
  } catch {
    // The first draw can still compile materials on drivers without async support.
  }

  let display: HTMLElement;
  let lastTransform = "";
  let focused = false, shown = false;
  let pose = 0, origin = 0, started = 0;
  let mouseX = 0, mouseY = 0, pitch = 0, yaw = 0;
  let frame = 0, last = 0, speed = 0, width = 0;
  let music: Playback = { status: "loading" };
  let trackStart = 0;
  const parked = -Math.PI / 60;
  const armAngle = spring(parked);
  const lift = spring(0);
  let image: HTMLImageElement | null = null;

  function project(dt: number, now: number) {
    const t = Math.max(0, Math.min(1, (now - started) / 800));
    pose = focused ? 1 + (1 - origin) * (t - 1) ** 2 * (2.6 * t - 1)
      : t < 1 ? origin * 2 ** (-10 * t) : 0;
    const blend = Math.min(1, pose);
    const dark = document.documentElement.dataset.theme === "dark";
    const response = 1 - .94 ** (dt * 60);
    pitch += (mouseY - pitch) * response;
    yaw += (mouseX - yaw) * response;
    const x = -.4 + .06 * pose + .05 * pitch;
    const y = -.12 + .26 * pose + .08 * yaw;
    const z = -.06 + .1 * pose;
    base.rotation.set(x, y, z);
    key.position.set(-.6 + .15 * blend, .9 - .35 * blend, 1 + .35 * blend);
    key.intensity = (1.1 + blend) * (dark ? 1.1 : 1);
    fill.intensity = (1.9 - .32 * blend) * (dark ? 1.12 : 1);
    rim.intensity = dark ? 1.6 : .56;
    camera.fov = 20 + 14 * blend;
    camera.position.z = 337.5 / Math.tan(camera.fov * Math.PI / 360);
    camera.updateProjectionMatrix();
    const distance = camera.position.z * width / 750;
    const transform = `perspective(${distance}px) rotateX(${-x}rad) rotateY(${y}rad) rotateZ(${-z}rad)`;
    if (transform !== lastTransform) {
      lastTransform = transform;
      display.style.transform = transform;
    }
    return t < 1 || Math.abs(mouseY - pitch) + Math.abs(mouseX - yaw) > .0002;
  }

  function paint(now: number) {
    frame = 0;
    if (!shown || disposed || !width || !display) return;
    const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60;
    last = now;
    const playing = music.status === "playing", tuning = music.status === "loading";
    const target = playing ? 1.75 : tuning ? .21 : 0;
    speed += (target - speed) * (1 - .985 ** (dt * 60));
    if (Math.abs(speed - target) < .003) speed = target;
    disc.rotation.z -= dt * speed;
    const duration = music.track?.durationMs;
    const progress = duration ? Math.min(1, Math.max(0, (now - trackStart) / duration)) : 0;
    const angle = playing || tuning ? grooveAngle(168 * (tuning ? .96 : .92 - .5 * progress)) : parked;
    const swing = Math.abs(armAngle.position - angle) > .012;
    const lifting = lift.step(Number(swing || tuning), 11, dt);
    const moving = (!swing || lift.position > .85) && armAngle.step(angle, swing ? 3.4 : 6, dt);
    arm.rotation.z = armAngle.position;
    arm.rotation.x = -.04444 * lift.position;
    const leaning = project(dt, now);
    try {
      renderer.render(scene, camera);
    } catch {
      fallback();
      return;
    }
    if (speed || swing || lifting || moving || leaning) schedule();
    else last = 0;
  }
  function schedule() {
    if (shown && !disposed && !frame) frame = requestAnimationFrame(paint);
  }
  const resize = new ResizeObserver(([entry]) => {
    const size = entry.contentRect;
    if (size.width && size.height) {
      width = size.width;
      renderer.setSize(width, size.height, false);
      schedule();
    }
  });
  resize.observe(canvas);
  const theme = new MutationObserver(schedule);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return {
    canvas,
    backend: "isWebGPUBackend" in renderer.backend ? "webgpu" : "webgl2",
    play(value) {
      const nextArt = value.track?.art;
      if (nextArt !== music.track?.art) {
        if (image) image.onload = null;
        const ctx = print.image.getContext("2d")!;
        label(ctx);
        print.needsUpdate = true;
        if (nextArt?.startsWith("https://i.scdn.co/")) {
          const cover = new Image();
          image = cover;
          cover.crossOrigin = "anonymous";
          cover.onload = () => {
            label(ctx, cover);
            print.needsUpdate = true;
            schedule();
          };
          cover.src = nextArt;
        }
      }
      music = value;
      trackStart = performance.now() - (music.track?.progressMs ?? 0);
      schedule();
    },
    face(element, next) {
      display = element;
      lastTransform = "";
      if (next !== focused) {
        origin = pose;
        started = performance.now();
        focused = next;
      }
      schedule();
    },
    lean(x, y) {
      mouseX = x;
      mouseY = y;
      schedule();
    },
    show(value) {
      shown = value;
      last = 0;
      if (shown) schedule();
      else { cancelAnimationFrame(frame); frame = 0; }
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      if (image) image.onload = null;
      scene.traverse((object) => {
        if (object instanceof Mesh) object.geometry.dispose();
      });
      print.dispose();
      grooves.dispose();
      for (const material of [graphite, chrome, shadow, metal, rubber, face, art]) material.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
