"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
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
  setTheme: (t: ThemeMode) => void;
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

function applyThemeToDom(next: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("rh-theme", next);
  } catch {}
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", next === "light" ? "#e5e4e0" : "#1e1e1f");
  }
}

export function UiProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [activeReel, setActiveReel] = useState<{
    reels: MotionReel[];
    index: number;
  } | null>(null);
  const [activeSlide, setActiveSlide] = useState<SlidePreview | null>(null);

  useEffect(() => {
    const current =
      document.documentElement.dataset.theme === "light" ? "light" : "dark";
    setThemeState(current);
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    applyThemeToDom(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      applyThemeToDom(next);
      return next;
    });
  }, []);

  const openReel = useCallback((reels: MotionReel[], index: number) => {
    setActiveReel({ reels, index });
  }, []);

  const closeReel = useCallback(() => {
    setActiveReel(null);
  }, []);

  const openSlide = useCallback((slide: SlidePreview) => {
    setActiveSlide(slide);
  }, []);

  const closeSlide = useCallback(() => {
    setActiveSlide(null);
  }, []);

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
  if (!ctx) throw new Error("useUi must be used inside UiProvider");
  return ctx;
}
