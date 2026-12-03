"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  boot,
  cleanup,
  enter,
  leave,
  onPage,
  scrollToTarget,
  type PageFn,
} from "./index";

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
      if (url.origin !== location.origin) return;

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
      if (mode.current !== "idle") return;
      mode.current = "push";
      const href = url.pathname + url.search + url.hash;
      router.prefetch(href);
      await leave(href);
      cleanup();
      router.push(href, { scroll: false });
    };
    const onPop = () => {
      mode.current = "pop";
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
    lastEnteredPath.current = pathname;
    const pop = mode.current === "pop";
    mode.current = "idle";
    enter({ transition: !pop, scrollTop: !pop && !location.hash });
  }, [pathname]);

  return null;
}

export function usePage(fn: PageFn) {
  useEffect(() => onPage(fn), [fn]);
}
