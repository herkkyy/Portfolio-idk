import type { Metadata } from "next";
import { AboutView } from "@/components/views/AboutView";
import { getDictionary, SITE_META } from "@/data/site";

const d = getDictionary("id");

export const metadata: Metadata = {
  title: d.meta.aboutTitle,
  description: d.meta.aboutDescription,
  alternates: {
    canonical: "/id/about",
    languages: {
      en: "/about",
      id: "/id/about",
    },
  },
  openGraph: {
    title: `${d.meta.aboutTitle} | ${SITE_META.name}`,
    description: d.meta.aboutDescription,
    url: `${SITE_META.url}/id/about`,
    images: ["/opengraph-image"],
  },
};

export default function AboutIdPage() {
  return <AboutView lang="id" />;
}
