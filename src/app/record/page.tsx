import type { Metadata } from "next";
import { RecordView } from "@/components/views/RecordView";
import { getDictionary } from "@/data/site";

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
    title: en.meta.recordTitle,
    description: en.meta.recordDescription,
    images: ["/opengraph-image"],
  },
};

export default function RecordPage() {
  return <RecordView lang="en" />;
}
