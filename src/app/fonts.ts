import { Barlow_Condensed, Bodoni_Moda, Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";

export const displayFont = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-display",
  display: "swap",
});

export const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const socialFont = Bodoni_Moda({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--f-social",
  display: "swap",
  preload: false,
});

export const posterFont = Barlow_Condensed({
  subsets: ["latin"],
  weight: "800",
  variable: "--f-poster",
  display: "swap",
  preload: false,
});
