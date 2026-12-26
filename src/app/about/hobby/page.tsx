import type { Metadata } from "next";
import { HobbyGallery } from "@/components/about/HobbyGallery";

export const metadata: Metadata = {
  title: "Hobbies",
  description: "Photographs from the golf course, the billiard table and behind the camera.",
  alternates: {
    canonical: "/about/hobby",
    languages: { en: "/about/hobby", id: "/id/about/hobby" },
  },
  openGraph: {
    title: "Hobbies",
    description: "Photographs from the golf course, the billiard table and behind the camera.",
    url: "/about/hobby",
    images: ["/opengraph-image"],
  },
};

export default function HobbyPage() {
  return <HobbyGallery lang="en" />;
}
