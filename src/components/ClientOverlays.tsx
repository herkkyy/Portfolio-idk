"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { UiProvider } from "@/context/UiContext";
import { CommandPalette } from "./CommandPalette";
import { Header } from "./Header";
import { StickyFooter } from "./StickyFooter";
import { PaperVeil } from "./PaperVeil";
import { PaperRippleCanvas } from "./PaperRippleCanvas";
import { AssistantCursors } from "./AssistantCursors";
import { DossierFlightLayer } from "./record/DossierFlightLayer";
import { Motion } from "./Motion";
import type { ReactNode } from "react";

const CinemaModal = dynamic(
  () => import("./CinemaModal").then((m) => m.CinemaModal),
  { ssr: false }
);

function ShellBody({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const route = pathname.replace(/^\/id(?=\/)/, "");
  const isStageRoute = route === "/work" || route === "/record";
  const showFooter = !isStageRoute && !route.startsWith("/record/");

  return (
    <>
      <Header />
      <PaperVeil />
      <DossierFlightLayer />
      <AssistantCursors />
      <div className={`page-sheet${isStageRoute ? " page-sheet--wheel" : ""}`} data-footer={showFooter}>
        <div className="paper-clip-box" aria-hidden="true">
          <PaperRippleCanvas />
        </div>
        <main id="main" tabIndex={-1} className="page-main">
          {children}
        </main>
        {showFooter && <span data-sheet-edge aria-hidden="true" />}
      </div>
      {showFooter && <StickyFooter />}
      <CommandPalette />
      <CinemaModal />
      <Motion />
    </>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <UiProvider>
      <ShellBody>{children}</ShellBody>
    </UiProvider>
  );
}
