"use client";

import { useEffect, useRef } from "react";
import { isAlbumStep, markAlbumEntry } from "./hobby";
import { consumeSkipVeilEnter } from "./veilBypass";
import { usePathname, useRouter } from "next/navigation";
import {
  boot,
  cleanup,
  enter,
  leave,
  onPage,
  resetVeilSurface,
  scrollToTarget,
  type PageFn,
} from "./index";
import {
  beginNavEpoch,
  cancelNavEpochOnPop,
  isNavEpochCurrent,
} from "./veilTiming";

export function Engine({ setup }: { setup?: () => void }) {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const mode = useRef<"idle" | "push" | "pop">("idle");
  const lastEnteredPath = useRef<string>(pathname);

  useEffect(() => {
    boot(setup);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onClick = async (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const a = (e.target as Element).closest("a");
      if (
        !a ||
        (a.target && a.target !== "_self") ||
        a.hasAttribute("download") ||
        a.hasAttribute("data-no-transition")
      )
        return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || isAlbumStep(location.pathname, url.pathname)) return;

      if (url.pathname === location.pathname && url.hash) {
        const target = document.querySelector<HTMLElement>(url.hash);
        if (target) {
          e.preventDefault();
          history.pushState(null, "", url.hash);
          scrollToTarget(target);
        }
        return;
      }

      if (url.pathname === location.pathname) return;
      e.preventDefault();
      if (mode.current === "push") return;
      mode.current = "push";
      const token = beginNavEpoch();
      const href = url.pathname + url.search + url.hash;
      router.prefetch(href);
      await leave(href);
      if (!isNavEpochCurrent(token)) {
        if (mode.current === "push") mode.current = "idle";
        return;
      }
      cleanup();
      router.push(href, { scroll: false });
    };
    const onPop = () => {
      if (lastEnteredPath.current === location.pathname && mode.current === "idle") return;
      cancelNavEpochOnPop();
      mode.current = "pop";
      consumeSkipVeilEnter();
      if (isAlbumStep(lastEnteredPath.current, location.pathname)) return;
      resetVeilSurface();
      cleanup();
    };
    document.addEventListener("click", onClick, true);
    addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      removeEventListener("popstate", onPop);
    };
  }, [router]);

  useEffect(() => {
    // Guard against React Strict Mode double-effect firing during initial boot
    if (lastEnteredPath.current === pathname) {
      return;
    }
    const previous = lastEnteredPath.current;
    lastEnteredPath.current = pathname;
    const pop = mode.current === "pop";
    mode.current = "idle";
    if (isAlbumStep(previous, pathname)) {
      if (!pop) markAlbumEntry(pathname);
      return;
    }
    enter({ transition: !pop, scrollTop: !pop && !location.hash });
  }, [pathname]);

  return null;
}

export function usePage(fn: PageFn) {
  useEffect(() => onPage(fn), [fn]);
}
