import type { MetadataRoute } from "next";
import { getDictionary, SITE_META } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const slugs = getDictionary("en").projects.map((p) => p.slug);
  const enPaths = [
    "/",
    "/work",
    "/work/careercode",
    ...slugs.map((s) => `/work/${s}`),
    "/motionlab",
    "/record",
    "/about",
  ];
  const paths = [
    ...enPaths,
    ...enPaths.map((p) => (p === "/" ? "/id" : `/id${p}`)),
  ];

  return paths.map((p) => ({
    url: `${SITE_META.url}${p}`,
    changeFrequency: "monthly",
    priority: p === "/" || p === "/id" ? 1 : 0.85,
  }));
}
