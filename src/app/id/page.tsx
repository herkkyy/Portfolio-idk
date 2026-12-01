import type { Metadata } from "next";
import { HomeView } from "@/components/home/HomeView";
import { getDictionary } from "@/data/site";

const idDict = getDictionary("id");

export const metadata: Metadata = {
  title: { absolute: idDict.meta.title },
  description: idDict.meta.description,
  alternates: {
    canonical: "/id",
    languages: {
      en: "/",
      id: "/id",
    },
  },
};

export default function IdHomePage() {
  return <HomeView lang="id" />;
}
