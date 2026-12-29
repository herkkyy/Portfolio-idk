import type { Metadata } from "next";
import { HobbyGallery } from "@/components/about/HobbyGallery";

export const metadata: Metadata = {
  title: "What’s up on socials",
  description: "Seven photographs from Herky and links to Instagram, LinkedIn and GitHub.",
  alternates: {
    canonical: "/about/hobby",
    languages: { en: "/about/hobby", id: "/id/about/hobby" },
  },
  openGraph: {
    title: "What’s up on socials",
    description: "Seven photographs from Herky and links to Instagram, LinkedIn and GitHub.",
    url: "/about/hobby",
    images: ["/opengraph-image"],
  },
};

export default function HobbyPage() {
  return <HobbyGallery lang="en" />;
}
