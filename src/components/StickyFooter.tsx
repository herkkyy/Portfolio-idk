"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDictionary, prefixPath, SITE_META } from "@/data/site";
import { scrollToTarget } from "@/engine";
import { useUi } from "@/context/UiContext";
import type { Lang } from "@/data/types";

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
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__cta">
          <div>
            <p className="site-footer__prompt">{dict.footer.prompt}</p>
            <button
              type="button"
              onClick={handleCopy}
              className="site-footer__email"
            >
              <span>{SITE_META.email}</span>
              <span className="site-footer__chip">
                {copied ? dict.footer.copied : dict.footer.copyHint}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            className="btn-fill btn-fill--ghost"
            data-fill
          >
            <span className="btn-fill__bg" aria-hidden="true" />
            <span>{dict.footer.backTop}</span>
          </button>
        </div>

        <div className="site-footer__grid">
          <div className="site-footer__col">
            <span className="site-footer__head">{dict.footer.colIndex}</span>
            <Link href={prefixPath(lang, "/")}>{dict.nav.home}</Link>
            <Link href={prefixPath(lang, "/work")}>{dict.nav.work}</Link>
            <Link href={prefixPath(lang, "/work/careercode")}>
              CareerCode.id
            </Link>
            <Link href={prefixPath(lang, "/motionlab")}>
              {dict.nav.motionlab}
            </Link>
            <Link href={prefixPath(lang, "/record")}>{dict.nav.ledger}</Link>
            <Link href={prefixPath(lang, "/about")}>{dict.nav.about}</Link>
          </div>

          <div className="site-footer__col">
            <span className="site-footer__head">{dict.footer.colVerify}</span>
            <a
              href={SITE_META.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub · herkkyy
            </a>
            <a
              href={SITE_META.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn · rizkyanandaherly
            </a>
            <a
              href={SITE_META.instagram}
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram · rizkyanly
            </a>
          </div>

          <div className="site-footer__col">
            <span className="site-footer__head">{dict.footer.colDirect}</span>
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
              className="site-footer__linkbtn"
              onClick={() => setCmdkOpen(true)}
            >
              {dict.nav.cmdk} (⌘K)
            </button>
          </div>
        </div>

        <div className="site-footer__colophon">
          <span>© 2026 {SITE_META.name}</span>
          <span>{dict.footer.colophon}</span>
        </div>
      </div>
    </footer>
  );
}
