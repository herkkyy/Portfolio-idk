import type { Metadata } from "next";
import { getDictionary } from "@/data/site";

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
    title: d.meta.aboutTitle,
    description: d.meta.aboutDescription,
    images: ["/opengraph-image"],
  },
};

export default function IdAboutPage() {
  return null;
}
