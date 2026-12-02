import type { Metadata } from "next";
import { RecordView } from "@/components/views/RecordView";
import { getDictionary } from "@/data/site";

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
    title: id.meta.recordTitle,
    description: id.meta.recordDescription,
    images: ["/opengraph-image"],
  },
};

export default function IdRecordPage() {
  return <RecordView lang="id" />;
}
