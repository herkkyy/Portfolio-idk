"use client";

import { useMemo } from "react";
import { OrgBooksStage } from "@/components/record/OrgBooksStage";
import {
  getDossierUiLabels,
  getExperienceDossierBooks,
} from "@/data/dossiers";
import type { Lang } from "@/data/types";

export function RecordView({ lang }: { lang: Lang }) {
  const books = useMemo(() => getExperienceDossierBooks(lang), [lang]);
  const uiLabels = useMemo(() => getDossierUiLabels(lang), [lang]);

  return <OrgBooksStage books={books} lang={lang} labels={uiLabels} />;
}
