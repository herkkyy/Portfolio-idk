import type { Metadata } from "next";
import { MotionLabView } from "@/components/views/MotionLabView";
import { getDictionary, SITE_META } from "@/data/site";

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
    title: `${id.meta.motionlabTitle} | ${SITE_META.name}`,
    description: id.meta.motionlabDescription,
    url: `${SITE_META.url}/id/motionlab`,
    images: ["/opengraph-image"],
  },
};

export default function MotionLabIdPage() {
  return <MotionLabView lang="id" />;
}
