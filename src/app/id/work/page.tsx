import type { Metadata } from "next";
import { WorkIndexView } from "@/components/views/WorkIndexView";
import { getDictionary, SITE_META } from "@/data/site";

const id = getDictionary("id");

export const metadata: Metadata = {
  title: id.meta.workTitle,
  description: id.meta.workDescription,
  alternates: {
    canonical: "/id/work",
    languages: {
      en: "/work",
      id: "/id/work",
    },
  },
  openGraph: {
    title: `${id.meta.workTitle} | ${SITE_META.name}`,
    description: id.meta.workDescription,
    url: `${SITE_META.url}/id/work`,
    images: ["/opengraph-image"],
  },
};

export default function WorkIdPage() {
  return <WorkIndexView lang="id" />;
}
