"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { UiProvider } from "@/context/UiContext";
import { Header } from "./Header";
import { StickyFooter } from "./StickyFooter";
import { PaperVeil } from "./PaperVeil";
import { PaperRippleCanvas } from "./PaperRippleCanvas";
import { CustomCursor } from "./CustomCursor";
import { Motion } from "./Motion";
import type { ReactNode } from "react";

const CommandPalette = dynamic(
  () => import("./CommandPalette").then((m) => m.CommandPalette),
  { ssr: false }
);

const CinemaModal = dynamic(
  () => import("./CinemaModal").then((m) => m.CinemaModal),
  { ssr: false }
);

function ShellBody({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const isWheelRoute = pathname === "/work" || pathname === "/id/work";

  return (
    <>
      <Header />
      <PaperVeil />
      <CustomCursor />
      <div className={`page-sheet ${isWheelRoute ? "page-sheet--wheel" : ""}`}>
        {/* Confine sticky paper shader to page-sheet bounds so it never bleeds over the sticky footer */}
        <div className="paper-clip-box" aria-hidden="true">
          <PaperRippleCanvas />
        </div>
        <main id="main" tabIndex={-1} className="page-main">
          {children}
        </main>
      </div>
      {!isWheelRoute ? <StickyFooter /> : null}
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
