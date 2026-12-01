import type { Metadata } from "next";
import { WorkIndexView } from "@/components/views/WorkIndexView";
import { getDictionary, SITE_META } from "@/data/site";

const en = getDictionary("en");

export const metadata: Metadata = {
  title: en.meta.workTitle,
  description: en.meta.workDescription,
  alternates: {
    canonical: "/work",
    languages: {
      en: "/work",
      id: "/id/work",
    },
  },
  openGraph: {
    title: `${en.meta.workTitle} | ${SITE_META.name}`,
    description: en.meta.workDescription,
    url: `${SITE_META.url}/work`,
    images: ["/opengraph-image"],
  },
};

export default function WorkPage() {
  return <WorkIndexView lang="en" />;
}
