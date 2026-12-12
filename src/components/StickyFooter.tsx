"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDictionary, prefixPath, SITE_META } from "@/data/site";
import { scrollToTarget } from "@/engine";
import { FluidWordmark } from "./FluidWordmark";
import { useUi } from "@/context/UiContext";
import type { Lang } from "@/data/types";

const CodeHandsCanvas = dynamic(
  () => import("./CodeHandsCanvas").then((m) => m.CodeHandsCanvas),
  { ssr: false }
);

export function StickyFooter() {
  const pathname = usePathname() || "/";
  const lang: Lang =
    pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en";
  const dict = getDictionary(lang);
  const { setCmdkOpen } = useUi();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SITE_META.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${SITE_META.email}`;
    }
  };

  return (
    <footer className="sticky-foot">
      <div className="sticky-foot__inner">
        <div className="sticky-foot__top">
          <div className="sticky-foot__cta">
            <p className="sticky-foot__prompt">{dict.footer.prompt}</p>
            <button
              type="button"
              onClick={handleCopy}
              className="sticky-foot__email"
              data-cursor={lang === "id" ? "SALIN" : "COPY"}
            >
              <span>{SITE_META.email}</span>
              <span className="sticky-foot__copy-chip">
                {copied ? dict.footer.copied : dict.footer.copyHint}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            className="btn-fill btn-fill--inv"
            data-fill
          >
            <span className="btn-fill__bg" aria-hidden="true" />
            <span>{dict.footer.backTop}</span>
          </button>
        </div>

        <CodeHandsCanvas />

        <div className="sticky-foot__cols">
          <div className="sticky-foot__col">
            <span className="sticky-foot__head">{dict.footer.colIndex}</span>
            <Link href={prefixPath(lang, "/work")}>{dict.nav.work}</Link>
            <Link href={prefixPath(lang, "/work/careercode")}>{dict.nav.pitch}</Link>
            <Link href={prefixPath(lang, "/motionlab")}>{dict.nav.motionlab}</Link>
            <Link href={prefixPath(lang, "/record")}>{dict.nav.ledger}</Link>
            <Link href={prefixPath(lang, "/about")}>{dict.nav.about}</Link>
          </div>

          <div className="sticky-foot__col">
            <span className="sticky-foot__head">{dict.footer.colVerify}</span>
            <a href={SITE_META.github} target="_blank" rel="noopener noreferrer">
              GitHub · herkkyy
            </a>
            <a href={SITE_META.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn · rizkyanandaherly
            </a>
            <a href={SITE_META.instagram} target="_blank" rel="noopener noreferrer">
              Instagram · rizkyanly
            </a>
          </div>

          <div className="sticky-foot__col">
            <span className="sticky-foot__head">{dict.footer.colDirect}</span>
            <a
              href={SITE_META.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-no-transition
            >
              {dict.footer.cvPlaceholderLabel}
            </a>
            <button
              type="button"
              className="sticky-foot__cmdk"
              onClick={() => setCmdkOpen(true)}
            >
              {dict.nav.cmdk} (⌘K)
            </button>
          </div>
        </div>

        <div className="sticky-foot__wordmark">
          <FluidWordmark text={SITE_META.wordmark} variant="footer" />
        </div>

        <div className="sticky-foot__bar">
          <span>© 2026 {SITE_META.name}</span>
          <span>{dict.footer.colophon}</span>
        </div>
      </div>
    </footer>
  );
}
