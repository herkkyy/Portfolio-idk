"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { getDossierUiLabels } from "@/data/dossiers";
import type { Lang } from "@/data/types";

const ParticlePortrait = dynamic(
  () =>
    import("@/components/record/ParticlePortrait").then(
      (m) => m.ParticlePortrait
    ),
  { ssr: false }
);

export function AboutPortraitHero({ lang }: { lang: Lang }) {
  const labels = getDossierUiLabels(lang);
  return <ParticlePortrait lang={lang} labels={labels} />;
}

export function AboutPortraitStaticPreload() {
  return (
    <Image
      src="/media/about/rizky-herly.jpg"
      alt="Rizky Ananda Herly"
      width={900}
      height={1150}
      priority
      className="sr-only"
    />
  );
}
