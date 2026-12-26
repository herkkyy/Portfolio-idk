import type { Metadata } from "next";
import { HobbyGallery } from "@/components/about/HobbyGallery";

export const metadata: Metadata = {
  title: "Hobi",
  description: "Foto dari lapangan golf, meja biliar dan balik kamera Rizky.",
  alternates: {
    canonical: "/id/about/hobby",
    languages: { en: "/about/hobby", id: "/id/about/hobby" },
  },
  openGraph: {
    title: "Hobi",
    description: "Foto dari lapangan golf, meja biliar dan balik kamera Rizky.",
    url: "/id/about/hobby",
    images: ["/opengraph-image"],
  },
};

export default function HobbyPage() {
  return <HobbyGallery lang="id" />;
}
