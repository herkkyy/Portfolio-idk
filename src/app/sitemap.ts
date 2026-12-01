import type { MetadataRoute } from "next";
import { getDictionary, SITE_META } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const slugs = getDictionary("en").projects.map((p) => p.slug);
  const paths = [
    "/",
    "/about",
    ...slugs.map((s) => `/work/${s}`),
    "/id",
    "/id/about",
    ...slugs.map((s) => `/id/work/${s}`),
  ];

  return paths.map((p) => ({
    url: `${SITE_META.url}${p}`,
    changeFrequency: "monthly",
    priority: p === "/" || p === "/id" ? 1 : 0.8,
  }));
}
