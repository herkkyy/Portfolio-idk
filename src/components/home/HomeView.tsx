import { getDictionary } from "@/data/site";
import type { Lang } from "@/data/types";
import { HeroBand } from "./HeroBand";
import { ApproachBand } from "./ApproachBand";
import { SelectedWorkBand } from "./SelectedWorkBand";

export function HomeView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);

  return (
    <>
      <HeroBand dict={dict} />
      <ApproachBand dict={dict} />
      <SelectedWorkBand dict={dict} />
    </>
  );
}
