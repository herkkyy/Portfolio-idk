import type { Metadata } from "next";
import { MotionLabView } from "@/components/views/MotionLabView";
import { getDictionary } from "@/data/site";

const en = getDictionary("en");

export const metadata: Metadata = {
  title: en.meta.motionlabTitle,
  description: en.meta.motionlabDescription,
  alternates: {
    canonical: "/motionlab",
    languages: {
      en: "/motionlab",
      id: "/id/motionlab",
    },
  },
  openGraph: {
    title: en.meta.motionlabTitle,
    description: en.meta.motionlabDescription,
    images: ["/opengraph-image"],
  },
};

export default function MotionLabPage() {
  return <MotionLabView lang="en" />;
}
