import type { Metadata } from "next";
import { MotionLabView } from "@/components/views/MotionLabView";
import { getDictionary } from "@/data/site";

const id = getDictionary("id");

export const metadata: Metadata = {
  title: id.meta.motionlabTitle,
  description: id.meta.motionlabDescription,
  alternates: {
    canonical: "/id/motionlab",
    languages: {
      en: "/motionlab",
      id: "/id/motionlab",
    },
  },
  openGraph: {
    title: id.meta.motionlabTitle,
    description: id.meta.motionlabDescription,
    images: ["/opengraph-image"],
  },
};

export default function IdMotionLabPage() {
  return <MotionLabView lang="id" />;
}
