import type { Metadata } from "next";
import { PitchCaseView } from "@/components/views/PitchCaseView";
import { getDictionary, SITE_META } from "@/data/site";

const en = getDictionary("en");

export const metadata: Metadata = {
  title: en.meta.pitchTitle,
  description: en.meta.pitchDescription,
  alternates: {
    canonical: "/work/careercode",
    languages: {
      en: "/work/careercode",
      id: "/id/work/careercode",
    },
  },
  openGraph: {
    title: `${en.meta.pitchTitle} | ${SITE_META.name}`,
    description: en.meta.pitchDescription,
    url: `${SITE_META.url}/work/careercode`,
    images: ["/opengraph-image"],
  },
};

export default function CareerCodePage() {
  return <PitchCaseView lang="en" />;
}
