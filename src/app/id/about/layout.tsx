import type { ReactNode } from "react";
import { AboutView } from "@/components/views/AboutView";

export default function AboutLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AboutView lang="id" />
      {children}
    </>
  );
}
