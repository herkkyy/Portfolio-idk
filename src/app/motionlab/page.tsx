import type { Metadata } from "next";
import { MotionLabView } from "@/components/views/MotionLabView";
import { getDictionary, SITE_META } from "@/data/site";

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
    title: `${en.meta.motionlabTitle} | ${SITE_META.name}`,
    description: en.meta.motionlabDescription,
    url: `${SITE_META.url}/motionlab`,
    images: ["/opengraph-image"],
  },
};

export default function MotionLabPage() {
  return <MotionLabView lang="en" />;
}
