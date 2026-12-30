"use client";

import { useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";

export function isAlbumStep(from: string, to: string) {
  const parent = from.endsWith("/hobby") ? to : from;
  const child = parent === from ? to : from;
  return (parent === "/about" || parent === "/id/about") && child === parent + "/hobby";
}

// Mark only the history entry pushed over the desk. A shared link may have
// an unrelated site behind it, so history.length cannot tell us where to go.
export function markAlbumEntry(path: string) {
  if (path.endsWith("/hobby")) {
    history.replaceState({ ...history.state, herkyDesk: path.slice(0, -6) }, "");
  }
}

export function useCloseHobby() {
  const router = useRouter();
  const path = usePathname();
  const parent = path.startsWith("/id/") ? "/id/about" : "/about";
  return useCallback(() => {
    if (history.state?.herkyDesk === parent) router.back();
    else router.replace(parent, { scroll: false });
  }, [parent, router]);
}
