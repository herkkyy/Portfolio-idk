"use client";

import dynamic from "next/dynamic";
import { UiProvider } from "@/context/UiContext";
import { Header } from "./Header";
import { StickyFooter } from "./StickyFooter";
import { Motion } from "./Motion";
import type { ReactNode } from "react";

const PaperRippleCanvas = dynamic(
  () => import("./PaperRippleCanvas").then((m) => m.PaperRippleCanvas),
  { ssr: false }
);

const CommandPalette = dynamic(
  () => import("./CommandPalette").then((m) => m.CommandPalette),
  { ssr: false }
);

const CinemaModal = dynamic(
  () => import("./CinemaModal").then((m) => m.CinemaModal),
  { ssr: false }
);

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <UiProvider>
      <PaperRippleCanvas />
      <Header />
      <div className="page-sheet">
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <StickyFooter />
      </div>
      <CommandPalette />
      <CinemaModal />
      <Motion />
    </UiProvider>
  );
}
