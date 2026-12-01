import type { Metadata } from "next";
import { RecordView } from "@/components/views/RecordView";
import { getDictionary, SITE_META } from "@/data/site";

const en = getDictionary("en");

export const metadata: Metadata = {
  title: en.meta.recordTitle,
  description: en.meta.recordDescription,
  alternates: {
    canonical: "/record",
    languages: {
      en: "/record",
      id: "/id/record",
    },
  },
  openGraph: {
    title: `${en.meta.recordTitle} | ${SITE_META.name}`,
    description: en.meta.recordDescription,
    url: `${SITE_META.url}/record`,
    images: ["/opengraph-image"],
  },
};

export default function RecordPage() {
  return <RecordView lang="en" />;
}
