import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DossierPostView } from "@/components/views/DossierPostView";
import { DOSSIER_SLUGS, getDossierBySlug } from "@/data/dossiers";

export const dynamicParams = false;

export function generateStaticParams() {
  return DOSSIER_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const book = getDossierBySlug("en", slug);
  if (!book) return {};
  return {
    title: `${book.org} · Dossier ${book.num}`,
    description: book.tldr,
    alternates: {
      canonical: `/record/${book.slug}`,
      languages: {
        en: `/record/${book.slug}`,
        id: `/id/record/${book.slug}`,
      },
    },
    openGraph: {
      title: `${book.org} · Dossier ${book.num}`,
      description: book.tldr,
      images: ["/opengraph-image"],
    },
  };
}

export default async function RecordDossierPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const book = getDossierBySlug("en", slug);
  if (!book) notFound();
  return <DossierPostView slug={book.slug} lang="en" />;
}
