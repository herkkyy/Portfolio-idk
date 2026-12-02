import type { Metadata } from "next";
import { WorkIndexView } from "@/components/views/WorkIndexView";
import { getDictionary } from "@/data/site";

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
    title: id.meta.workTitle,
    description: id.meta.workDescription,
    images: ["/opengraph-image"],
  },
};

export default function IdWorkPage() {
  return <WorkIndexView lang="id" />;
}
