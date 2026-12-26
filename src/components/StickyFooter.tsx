"use client";

import { useEffect, useRef, useState } from "react";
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
  { ssr: false, loading: () => <div className="sticky-foot__hands" aria-hidden="true" /> }
);

export function StickyFooter() {
  const pathname = usePathname() || "/";
  const lang: Lang =
    pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en";
  const dict = getDictionary(lang);
  const { setCmdkOpen } = useUi();
  const [copied, setCopied] = useState(false);

  const footer = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = footer.current!;
    const measure = () => el.toggleAttribute("data-fits", el.offsetHeight <= innerHeight);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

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
    <footer ref={footer} className="sticky-foot">
      <div className="sticky-foot__inner">
        <div className="sticky-foot__top">
          <div className="sticky-foot__cta">
            <p className="sticky-foot__prompt">
              {lang === "id" ? "HUBUNGI SAYA" : "WRITE ME"}
            </p>
            <button
              type="button"
              onClick={handleCopy}
              className="sticky-foot__email"
            >
              <span className="sticky-foot__email-addr">{SITE_META.email}</span>
              <span className="sticky-foot__copy-chip" aria-live="polite">
                {copied ? dict.footer.copied : dict.footer.copyHint}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              document.getElementById("main")?.focus({ preventScroll: true });
              scrollToTarget(0);
            }}
            className="sticky-foot__top-btn"
          >
            <span>{dict.footer.backTop}</span>
            <span aria-hidden="true">↑</span>
          </button>
        </div>

        <CodeHandsCanvas />

        <div className="sticky-foot__meta-bar">
          <div className="sticky-foot__col">
            <span className="sticky-foot__head">{dict.footer.colIndex}</span>
            <div className="sticky-foot__links">
              <Link href={prefixPath(lang, "/")}>{dict.nav.home}</Link>
              <Link href={prefixPath(lang, "/work")}>{dict.nav.work}</Link>
              <Link href={prefixPath(lang, "/motionlab")}>
                {dict.nav.motionlab}
              </Link>
              <Link href={prefixPath(lang, "/record")}>{dict.nav.ledger}</Link>
              <Link href={prefixPath(lang, "/about")}>{dict.nav.about}</Link>
            </div>
          </div>

          <div className="sticky-foot__col">
            <span className="sticky-foot__head">{dict.footer.colVerify}</span>
            <div className="sticky-foot__links">
              <a
                href={SITE_META.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub <span aria-hidden="true">↗</span>
              </a>
              <a
                href={SITE_META.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn <span aria-hidden="true">↗</span>
              </a>
              <a
                href={SITE_META.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <div className="sticky-foot__col">
            <span className="sticky-foot__head">{dict.footer.colDirect}</span>
            <div className="sticky-foot__links">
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

          <p className="sticky-foot__copy">© 2026 {SITE_META.name}</p>
        </div>

        <div className="sticky-foot__wordmark">
          <FluidWordmark text={SITE_META.wordmark} variant="footer" />
        </div>
      </div>
    </footer>
  );
}
