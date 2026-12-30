import {
  AmbientLight,
  Box3,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhongMaterial,
  OrthographicCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

function createModel(name: string, svg: string) {
  const { paths } = new SVGLoader().parse(svg);
  const group = new Group();
  const bounds = new Box3();
  const layers = paths.map((path) => {
    const shapes = path.toShapes();
    for (const shape of shapes) {
      for (const point of shape.getPoints(6)) bounds.expandByPoint(new Vector3(point.x, point.y, 0));
    }
    return { shapes, color: path.color };
  });
  if (bounds.isEmpty()) throw new Error("Empty emblem");

  const center = bounds.getCenter(new Vector3());
  const size = bounds.getSize(new Vector3());
  const width = Math.max(size.x, size.y);
  const depth = width * (name === "produktifkuy" ? 0.036 : 0.068);
  const bevel = width * (name === "produktifkuy" ? 0.0011 : name === "sre" ? 0.0045 : 0.007);
  const gradient = new Color("#7bb194");

  for (const [index, { shapes, color }] of layers.entries()) {
    if (!shapes.length) continue;
    const geometry = new ExtrudeGeometry(shapes, {
      depth, curveSegments: shapes.length > 5 ? 5 : 11, bevelSegments: 3, bevelSize: bevel,
      bevelThickness: bevel * 1.45,
    });
    geometry.translate(-center.x, -center.y, index * bevel * 0.6 - depth / 2);
    if (name === "produktifkuy" && index === layers.length - 1) {
      const positions = geometry.getAttribute("position");
      const colors = positions.clone();
      const tint = new Color();
      for (let i = 0; i < positions.count; i++) {
        tint.copy(color).lerp(gradient, Math.pow(Math.max(0, positions.getX(i) / width + 0.5), 1.9));
        colors.setXYZ(i, tint.r, tint.g, tint.b);
      }
      geometry.setAttribute("color", colors);
    }
    const tinted = geometry.hasAttribute("color");
    const material = new MeshPhongMaterial({
      color: tinted ? 0xffffff : color,
      vertexColors: tinted,
      specular: 0x999999,
      shininess: 72,
    });
    group.add(new Mesh(geometry, material));
  }
  const factor = 1.85 / width;
  group.scale.set(factor, -factor, factor);
  return group;
}

function freeModel(model: Group) {
  for (const layer of model.children) {
    if (layer instanceof Mesh) {
      layer.geometry.dispose();
      layer.material.dispose();
    }
  }
}

export function createEmblemRenderer(context: WebGL2RenderingContext, slots: number) {
  const canvas = context.canvas as HTMLCanvasElement;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, slots * 2 - 1, 1, -1, 0.1, 10);
  camera.position.z = 4;
  const key = new DirectionalLight(0xfff8ee, 2.85);
  key.position.set(-2.2, 2.9, 4.1);
  const edge = new DirectionalLight(0xd6e6ff, 2.5);
  edge.position.set(2, 1.6, -0.8);
  scene.add(new AmbientLight(0xffffff, 0.83), key, edge);

  const models = new Map<number, Group>();

  return {
    isLost: () => context.isContextLost(),
    add(slot: number, id: string, svg: string) {
      const model = createModel(id, svg);
      model.position.x = slot * 2;
      models.set(slot, model);
      scene.add(model);
    },
    resize(size: number) {
      if (canvas.height !== size || canvas.width !== size * slots) renderer.setSize(size * slots, size, false);
    },
    render(angle: number, visible: Set<number>) {
      for (const [slot, model] of models) {
        model.visible = visible.has(slot);
        if (!model.visible) continue;
        // Let each mark linger face-on, staggering the edge-on views across the shelf.
        const phase = angle + (slot % 2 ? -1 : 1) * slot * 0.22;
        model.rotation.set(0.15, phase - 0.55 * Math.sin(phase) - 0.2, 0);
      }
      renderer.render(scene, camera);
    },
    dispose() {
      models.forEach(freeModel);
      models.clear();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
