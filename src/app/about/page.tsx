import type { Metadata } from "next";
import { AboutView } from "@/components/views/AboutView";
import { getDictionary, SITE_META } from "@/data/site";

const d = getDictionary("en");

export const metadata: Metadata = {
  title: d.meta.aboutTitle,
  description: d.meta.aboutDescription,
  alternates: {
    canonical: "/about",
    languages: {
      en: "/about",
      id: "/id/about",
    },
  },
  openGraph: {
    title: `${d.meta.aboutTitle} | ${SITE_META.name}`,
    description: d.meta.aboutDescription,
    url: `${SITE_META.url}/about`,
    images: ["/opengraph-image"],
  },
};

export default function AboutPage() {
  return <AboutView lang="en" />;
}
