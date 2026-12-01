import type { Metadata } from "next";
import { RecordView } from "@/components/views/RecordView";
import { getDictionary, SITE_META } from "@/data/site";

const id = getDictionary("id");

export const metadata: Metadata = {
  title: id.meta.recordTitle,
  description: id.meta.recordDescription,
  alternates: {
    canonical: "/id/record",
    languages: {
      en: "/record",
      id: "/id/record",
    },
  },
  openGraph: {
    title: `${id.meta.recordTitle} | ${SITE_META.name}`,
    description: id.meta.recordDescription,
    url: `${SITE_META.url}/id/record`,
    images: ["/opengraph-image"],
  },
};

export default function RecordIdPage() {
  return <RecordView lang="id" />;
}
