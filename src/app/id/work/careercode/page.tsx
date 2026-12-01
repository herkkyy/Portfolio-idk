import type { Metadata } from "next";
import { PitchCaseView } from "@/components/views/PitchCaseView";
import { getDictionary, SITE_META } from "@/data/site";

const id = getDictionary("id");

export const metadata: Metadata = {
  title: id.meta.pitchTitle,
  description: id.meta.pitchDescription,
  alternates: {
    canonical: "/id/work/careercode",
    languages: {
      en: "/work/careercode",
      id: "/id/work/careercode",
    },
  },
  openGraph: {
    title: `${id.meta.pitchTitle} | ${SITE_META.name}`,
    description: id.meta.pitchDescription,
    url: `${SITE_META.url}/id/work/careercode`,
    images: ["/opengraph-image"],
  },
};

export default function CareerCodeIdPage() {
  return <PitchCaseView lang="id" />;
}
