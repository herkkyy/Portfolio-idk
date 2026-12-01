"use client";

import { Engine } from "@/engine/next";
import { setLoaderFormat } from "@/engine";

function setupMotion() {
  setLoaderFormat((p) => String(Math.round(p)).padStart(3, "0"));
}

export function Motion() {
  return <Engine setup={setupMotion} />;
}
