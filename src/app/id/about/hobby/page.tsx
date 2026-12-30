import type { Metadata } from "next";
import { HobbyGallery } from "@/components/about/HobbyGallery";

export const metadata: Metadata = {
  title: "Media sosial Herky",
  description: "Tujuh foto Herky dan tautan ke Instagram, LinkedIn, dan GitHub.",
  alternates: {
    canonical: "/id/about/hobby",
    languages: { en: "/about/hobby", id: "/id/about/hobby" },
  },
  openGraph: {
    title: "Media sosial Herky",
    description: "Tujuh foto Herky dan tautan ke Instagram, LinkedIn, dan GitHub.",
    url: "/id/about/hobby",
    images: ["/opengraph-image"],
  },
};

export default function HobbyPage() {
  return <HobbyGallery lang="id" />;
}
