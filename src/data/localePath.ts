import { DOSSIER_SLUGS } from "./dossiers";
import type { Lang } from "./types";

const STATIC_EN_PATHS = new Set([
  "/",
  "/work",
  "/work/obatin",
  "/work/warehouse-track",
  "/work/pelita-bahagia",
  "/work/careercode",
  "/motionlab",
  "/record",
  "/about",
  "/about/hobby",
]);

const DOSSIER_SLUG_SET = new Set<string>(DOSSIER_SLUGS);

function isValidEnPath(baseEn: string): boolean {
  if (STATIC_EN_PATHS.has(baseEn)) return true;
  if (baseEn.startsWith("/record/")) {
    const slug = baseEn.slice("/record/".length);
    return DOSSIER_SLUG_SET.has(slug);
  }
  return false;
}

export function swapLocalePath(pathname: string, target: Lang): string {
  const clean = (pathname || "/").split("?")[0].split("#")[0];
  const baseEn =
    clean === "/id"
      ? "/"
      : clean.startsWith("/id/")
      ? clean.slice(3) || "/"
      : clean;

  if (!isValidEnPath(baseEn)) {
    return target === "id" ? "/id" : "/";
  }
  if (target === "id") {
    return baseEn === "/" ? "/id" : `/id${baseEn}`;
  }
  return baseEn;
}
