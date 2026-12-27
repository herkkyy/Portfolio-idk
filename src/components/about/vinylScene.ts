export type Player = {
  canvas: HTMLCanvasElement;
  backend: "webgpu" | "webgl2";
  show: (active: boolean) => void;
  play: (playing: boolean) => void;
  dispose: () => void;
}

import {
  AmbientLight, BoxGeometry, CanvasTexture, CircleGeometry, CylinderGeometry, DirectionalLight,
  Group, Mesh, MeshBasicMaterial, MeshPhongMaterial, OrthographicCamera, Scene, SRGBColorSpace,
  WebGPURenderer, type BufferGeometry, type Material,
} from "three/webgpu";

function cutRecord() {
  const face = document.createElement("canvas");
  face.width = face.height = 768;
  const ctx = face.getContext("2d")!;
  ctx.translate(384, 384);
  const shine = ctx.createConicGradient(-0.5, 0, 0);
  [0, .5].forEach((start) => {
    shine.addColorStop(start, "#19191b");
    shine.addColorStop(start + .13, "#2b2b2e");
    shine.addColorStop(start + .18, "#414144");
    shine.addColorStop(start + .235, "#252527");
    shine.addColorStop(start + .45, "#17171a");
  });
  shine.addColorStop(1, "#19191b");
  ctx.fillStyle = shine;
  ctx.fillRect(-384, -384, 768, 768);
  for (let r = 139; r < 381; r += 4) {
    const gap = (r - 139) % 40 === 0;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.lineWidth = gap ? 3 : 1;
    ctx.strokeStyle = gap ? "#070708" : "#ffffff1b";
    ctx.stroke();
    if (gap) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 2, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "#ffffff96";
      ctx.stroke();
    }
  }
  ctx.fillStyle = "#edece9";
  ctx.beginPath();
  ctx.arc(0, 0, 128, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1b1b1c";
  ctx.textAlign = "center";
  ctx.font = "900 42px Arial";
  ctx.fillText("herky.", 0, -45);
  ctx.font = "bold 14px monospace";
  ctx.fillText("BDG   •   01", 0, 76);
  const texture = new CanvasTexture(face);
  texture.colorSpace = SRGBColorSpace;
  return texture;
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
  const camera = new OrthographicCamera(0, 344, 200, 0, .1, 600);
  camera.position.z = 450;
  const key = new DirectionalLight(0xffffff, 2.8);
  key.position.set(-2, 3, 4);
  const rim = new DirectionalLight(0xf2f4ff, 2.2);
  rim.position.set(2, -2, 1);
  scene.add(new AmbientLight(0xffffff, 1.1), key, rim);

  const chrome = new MeshPhongMaterial({ color: 0x99999b, specular: 0xffffff, shininess: 17 });
  const graphite = new MeshPhongMaterial({ color: 0x18181a, specular: 0x77777a, shininess: 46 });
  const shadow = new MeshBasicMaterial({ transparent: true, opacity: .21, color: 0x141410, depthWrite: false });
  const texture = cutRecord();
  function mesh(parent: Group | Scene, geo: BufferGeometry, material: Material, x: number, y: number, z: number) {
    const m = new Mesh(geo, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function drum(x: number, y: number, z: number, radius: number, height: number, material: Material) {
    mesh(scene, new CylinderGeometry(radius * .99, radius, height, radius > 60 ? 128 : 48),
      material, x, y, z).rotation.x = Math.PI / 2;
  }
  drum(101, 98, 0, 96, 1, shadow);
  drum(100, 100, 1, 95.5, 2, graphite);
  drum(100, 100, 3, 93.8, 2, chrome);
  drum(100, 100, 5, 92, 2, graphite);
  const disc = mesh(scene, new CircleGeometry(91, 128), new MeshBasicMaterial({ map: texture }), 100, 100, 6.1);
  drum(100, 100, 7, 3, 1, graphite);
  drum(100, 101, 9, 2, 2, chrome);

  drum(299, 168, 1, 17, 1, shadow);
  drum(298, 170, 3, 16.5, 3, chrome);
  drum(298, 170, 6, 14, 3, graphite);
  drum(298, 170, 10, 9, 4, chrome);
  const arm = new Group();
  scene.add(arm);
  arm.position.set(298, 170, 14);
  mesh(arm, new BoxGeometry(5, 183, 1), shadow, 2, -68, -5);
  mesh(arm, new CylinderGeometry(2.3, 2.3, 180, 20), chrome, 0, -60, 0);
  mesh(arm, new CylinderGeometry(7, 7, 13, 24), graphite, 0, 25, 0);
  mesh(arm, new CylinderGeometry(7.2, 7.2, 2, 24), chrome, 0, 22, 0);
  mesh(arm, new CylinderGeometry(4, 5, 9, 20), graphite, 0, -140, 0);
  mesh(arm, new BoxGeometry(10, 21, 6), graphite, 0, -154, 0);
  mesh(arm, new BoxGeometry(8, 2, 1), chrome, 0, -161, 3.1);
  drum(301, 31, 2, 5, 2, graphite);
  mesh(scene, new BoxGeometry(4, 11, 4), chrome, 301, 35, 6);
  for (const [x,y] of [[7,193], [337,193], [337,8], [7,8]]) {
    drum(x, y, 1, 1.6, 2, graphite);
  }

  let shown = false;
  let playing = false;
  let speed = 0;
  let frame = 0;
  let last = 0;
  function paint(now: number) {
    frame = 0;
    if (!shown || disposed) return;
    const dt = last ? Math.min(.06, (now - last) / 1000) : 0;
    last = now;
    speed += (Number(playing) - speed) * (1 - Math.exp(-dt * 6));
    if (Math.abs(speed - Number(playing)) < .002) speed = Number(playing);
    disc.rotation.z -= dt * speed * .82;
    arm.rotation.z = -.76 - speed * .185;
    arm.rotation.x = .04 * speed;
    try {
      renderer.render(scene, camera);
    } catch {
      fallback();
      return;
    }
    if (playing || speed > 0) schedule();
    else last = 0;
  }
  function schedule() {
    if (shown && !disposed && !frame) frame = requestAnimationFrame(paint);
  }
  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width && height) {
      renderer.setSize(width, height, false);
      schedule();
    }
  });
  resize.observe(canvas);
  return {
    canvas,
    backend: "isWebGPUBackend" in renderer.backend ? "webgpu" : "webgl2",
    play(value) { playing = value; schedule(); },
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
      scene.traverse((object) => {
        if (object instanceof Mesh) object.geometry.dispose();
      });
      texture.dispose();
      for (const material of [graphite, chrome, shadow, disc.material]) material.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
