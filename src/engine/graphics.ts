import type { Renderer } from "ogl";

// Probe the canvas that OGL will actually use. An extra test canvas would
// allocate one more graphics context on devices with limited GPU resources.
export function createRenderer(
  RendererClass: typeof Renderer,
  options: WebGLContextAttributes & { dpr: number }
) {
  const canvas = document.createElement("canvas");
  const attributes = { premultipliedAlpha: false, ...options };
  if (!canvas.getContext("webgl2", attributes) && !canvas.getContext("webgl", attributes)) {
    return null;
  }
  return new RendererClass({ canvas, ...options });
}
