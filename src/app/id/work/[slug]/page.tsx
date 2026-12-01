import type { Metadata } from "next";
import { CaseStudyView } from "@/components/views/CaseStudyView";
import { getDictionary, SITE_META } from "@/data/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getDictionary("id").projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = getDictionary("id").projects.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: `${p.title} · Studi ${p.index}`,
    description: p.hook,
    alternates: {
      canonical: `/id/work/${p.slug}`,
      languages: {
        en: `/work/${p.slug}`,
        id: `/id/work/${p.slug}`,
      },
    },
    openGraph: {
      title: `${p.title} | ${SITE_META.name}`,
      description: p.hook,
      url: `${SITE_META.url}/id/work/${p.slug}`,
      images: ["/opengraph-image"],
    },
  };
}

export default async function WorkCaseIdPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CaseStudyView slug={slug} lang="id" />;
}
