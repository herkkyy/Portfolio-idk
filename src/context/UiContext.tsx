"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { MotionReel } from "@/data/types";

interface SlidePreview {
  src: string;
  title: string;
  caption: string;
}

interface UiContextValue {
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

export function UiProvider({ children }: { children: ReactNode }) {
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [activeReel, setActiveReel] = useState<{
    reels: MotionReel[];
    index: number;
  } | null>(null);
  const [activeSlide, setActiveSlide] = useState<SlidePreview | null>(null);

  const openReel = useCallback((reels: MotionReel[], index: number) => {
    setActiveReel({ reels, index });
  }, []);

  const closeReel = useCallback(() => setActiveReel(null), []);
  const openSlide = useCallback((slide: SlidePreview) => setActiveSlide(slide), []);
  const closeSlide = useCallback(() => setActiveSlide(null), []);

  const value = useMemo(
    () => ({
      cmdkOpen,
      setCmdkOpen,
      activeReel,
      openReel,
      closeReel,
      activeSlide,
      openSlide,
      closeSlide,
    }),
    [cmdkOpen, activeReel, openReel, closeReel, activeSlide, openSlide, closeSlide]
  );

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi() {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi must be used within UiProvider");
  return ctx;
}
