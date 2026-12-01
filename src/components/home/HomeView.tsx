import { getDictionary } from "@/data/site";
import type { Lang } from "@/data/types";
import { HeroBand } from "./HeroBand";
import { PrinciplesBand } from "./PrinciplesBand";
import { SelectedWorkBand } from "./SelectedWorkBand";
import { ProcessBand } from "./ProcessBand";
import { PitchSpotlightBand } from "./PitchSpotlightBand";
import { MotionLabVaultBand } from "./MotionLabVaultBand";
import { ExperienceLedgerBand } from "./ExperienceLedgerBand";
import { AboutSnapshotBand } from "./AboutSnapshotBand";

export function HomeView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  return (
    <>
      <HeroBand dict={dict} />
      <PrinciplesBand dict={dict} />
      <SelectedWorkBand dict={dict} />
      <ProcessBand dict={dict} />
      <PitchSpotlightBand dict={dict} />
      <MotionLabVaultBand dict={dict} />
      <ExperienceLedgerBand dict={dict} />
      <AboutSnapshotBand dict={dict} />
    </>
  );
}
