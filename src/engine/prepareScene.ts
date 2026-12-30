import { prefersReducedMotion } from "./env";

const scenes = {
  "/record": () => import("@/components/record/emblemRenderer"),
  "/about": () => import("@/components/about/vinylScene"),
};
const prepared = new Set<string>();

// Load code on intent. Only the mounted page may allocate a graphics context.
export function prepareScene(href: string) {
  const path = new URL(href, location.href).pathname.replace(/^\/id(?=\/)/, "");
  if ((path !== "/record" && path !== "/about") || prepared.has(path)) return;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData || prefersReducedMotion()) return;
  prepared.add(path);
  void scenes[path]().catch(() => prepared.delete(path));
}
