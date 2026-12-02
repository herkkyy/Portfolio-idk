import type { Metadata } from "next";
import { PitchCaseView } from "@/components/views/PitchCaseView";
import { getDictionary } from "@/data/site";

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
    title: id.meta.pitchTitle,
    description: id.meta.pitchDescription,
    images: ["/opengraph-image"],
  },
};

export default function IdCareerCodePage() {
  return <PitchCaseView lang="id" />;
}
