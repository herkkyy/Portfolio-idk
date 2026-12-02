import type { Metadata } from "next";
import { PitchCaseView } from "@/components/views/PitchCaseView";
import { getDictionary } from "@/data/site";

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
    title: en.meta.pitchTitle,
    description: en.meta.pitchDescription,
    images: ["/opengraph-image"],
  },
};

export default function CareerCodePage() {
  return <PitchCaseView lang="en" />;
}
