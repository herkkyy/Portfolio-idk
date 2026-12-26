"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { MotionReel } from "@/data/types";

export type ThemeMode = "dark" | "light";

interface SlidePreview {
  src: string;
  title: string;
  caption: string;
}

interface UiContextValue {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  cmdkOpen: boolean;
  cmdkInstant: boolean;
  setCmdkOpen: (v: boolean, opts?: { instant?: boolean }) => void;
  activeReel: { reels: MotionReel[]; index: number; trigger?: HTMLElement } | null;
  openReel: (reels: MotionReel[], index: number, trigger?: HTMLElement) => void;
  closeReel: () => void;
  activeSlide: SlidePreview | null;
  openSlide: (slide: SlidePreview) => void;
  closeSlide: () => void;
}

const UiContext = createContext<UiContextValue | null>(null);

function subscribeTheme(onStoreChange: () => void): () => void {
  if (typeof document === "undefined") return () => {};
  const mo = new MutationObserver(onStoreChange);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => mo.disconnect();
}

function getThemeSnapshot(): ThemeMode {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerThemeSnapshot(): ThemeMode {
  return "dark";
}

export function UiProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );
  const [cmdkOpen, setCmdkOpenState] = useState(false);
  const [cmdkInstant, setCmdkInstant] = useState(false);

  const setCmdkOpen = useCallback(
    (v: boolean, opts?: { instant?: boolean }) => {
      if (v) {
        setCmdkInstant(Boolean(opts?.instant));
      }
      setCmdkOpenState(v);
    },
    []
  );
  const [activeReel, setActiveReel] = useState<UiContextValue["activeReel"]>(null);
  const [activeSlide, setActiveSlide] = useState<SlidePreview | null>(null);

  const setTheme = useCallback((mode: ThemeMode) => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = mode;
    }
    try {
      localStorage.setItem("rh-theme", mode);
    } catch {}
  }, []);

  const toggleTheme = useCallback(() => {
    const cur = getThemeSnapshot();
    const next: ThemeMode = cur === "dark" ? "light" : "dark";
    setTheme(next);
  }, [setTheme]);

  const openReel = useCallback((reels: MotionReel[], index: number, trigger?: HTMLElement) => {
    setActiveReel((current) => ({ reels, index, trigger: trigger ?? current?.trigger }));
  }, []);

  const closeReel = useCallback(() => setActiveReel(null), []);
  const openSlide = useCallback((slide: SlidePreview) => setActiveSlide(slide), []);
  const closeSlide = useCallback(() => setActiveSlide(null), []);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      cmdkOpen,
      cmdkInstant,
      setCmdkOpen,
      activeReel,
      openReel,
      closeReel,
      activeSlide,
      openSlide,
      closeSlide,
    }),
    [
      theme,
      setTheme,
      toggleTheme,
      cmdkOpen,
      cmdkInstant,
      setCmdkOpen,
      activeReel,
      openReel,
      closeReel,
      activeSlide,
      openSlide,
      closeSlide,
    ]
  );

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi() {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi must be used within UiProvider");
  return ctx;
}
