import { getDictionary } from "@/data/site";
import type { Lang } from "@/data/types";
import { HeroBand } from "./HeroBand";
import { DecideBand } from "./DecideBand";
import { KineticSplitBand } from "./KineticSplitBand";
import { SelectedWorkBand } from "./SelectedWorkBand";
import { ProcessBand } from "./ProcessBand";

export function HomeView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  return (
    <>
      <HeroBand dict={dict} />
      <DecideBand dict={dict} />
      <KineticSplitBand dict={dict} />
      <SelectedWorkBand dict={dict} />
      <ProcessBand dict={dict} />
    </>
  );
}
