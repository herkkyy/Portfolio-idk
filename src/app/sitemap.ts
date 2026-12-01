import type { MetadataRoute } from "next";
import { getDictionary, SITE_META } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date("2026-12-01");
  const slugs = getDictionary("en").projects.map((p) => p.slug);

  const staticPaths = [
    "/",
    "/work",
    "/work/careercode",
    "/motionlab",
    "/record",
    "/about",
    "/id",
    "/id/work",
    "/id/work/careercode",
    "/id/motionlab",
    "/id/record",
    "/id/about",
  ];

  const casePaths = slugs.flatMap((slug) => [
    `/work/${slug}`,
    `/id/work/${slug}`,
  ]);

  return [...staticPaths, ...casePaths].map((p) => ({
    url: `${SITE_META.url}${p === "/" ? "" : p}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: p === "/" || p === "/id" ? 1 : 0.8,
  }));
}
