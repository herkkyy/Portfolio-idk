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
  setCmdkOpen: (v: boolean) => void;
  activeReel: { reels: MotionReel[]; index: number } | null;
  openReel: (reels: MotionReel[], index: number) => void;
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
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [activeReel, setActiveReel] = useState<{
    reels: MotionReel[];
    index: number;
  } | null>(null);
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

  const openReel = useCallback((reels: MotionReel[], index: number) => {
    setActiveReel({ reels, index });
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
