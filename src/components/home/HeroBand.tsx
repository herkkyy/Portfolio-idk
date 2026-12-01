"use client";

import Link from "next/link";
import { FluidWordmark } from "@/components/FluidWordmark";
import { useUi } from "@/context/UiContext";
import { prefixPath, SITE_META } from "@/data/site";
import type { SiteDictionary } from "@/data/types";

export function HeroBand({ dict }: { dict: SiteDictionary }) {
  const { setCmdkOpen } = useUi();
  const isId = dict.lang === "id";
  const auditItems = isId
    ? [
        { code: "REC::03", label: "Sistem Tim Terbangun", href: prefixPath(dict.lang, "#work") },
        { code: "ERD::15", label: "Tabel Relasional WMS", href: prefixPath(dict.lang, "/work/warehouse-track") },
        { code: "PITCH::01", label: "Riset Bisnis CareerCode", href: prefixPath(dict.lang, "#careercode") },
        { code: "REEL::04", label: "Karya PR MotionLab", href: prefixPath(dict.lang, "#motionlab") },
      ]
    : [
        { code: "REC::03", label: "Shipped Team Systems", href: prefixPath(dict.lang, "#work") },
        { code: "ERD::15", label: "Normalized WMS Tables", href: prefixPath(dict.lang, "/work/warehouse-track") },
        { code: "PITCH::01", label: "Validated Business Pitch", href: prefixPath(dict.lang, "#careercode") },
        { code: "REEL::04", label: "MotionLab PR Reels", href: prefixPath(dict.lang, "#motionlab") },
      ];

  return (
    <section id="top" className="hero-section band--paper">
      <div className="hero-corners" data-reveal="fade" data-intro>
        <span>{dict.hero.fullName}</span>
        <span>{dict.hero.universityLine}</span>
        <span>{dict.hero.roleLine}</span>
      </div>

      <FluidWordmark
        text={SITE_META.wordmark}
        variant="hero"
        srText={`${dict.hero.fullName}, ${dict.hero.roleLine}`}
      />

      <div className="hero-bottom">
        <p className="hero-statement" data-split="lines" data-intro data-delay="0.12">
          {dict.hero.statement}{" "}
          <span className="hero-accent">
            {dict.hero.accentPhrase}
            <svg
              className="hero-underline"
              viewBox="0 0 220 14"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M3 10.5C56 4.2 148 2.8 217 8.4"
                stroke="#ff5b2e"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </p>

        <div className="hero-ctas" data-reveal="up" data-intro data-delay="0.2">
          <Link
            href={prefixPath(dict.lang, "#work")}
            className="btn-fill"
            data-fill
          >
            <span className="btn-fill__bg" aria-hidden="true" />
            <span>{dict.hero.primaryCta} ↓</span>
          </Link>

          <button
            type="button"
            onClick={() => setCmdkOpen(true)}
            className="btn-fill btn-fill--ghost"
            data-fill
          >
            <span className="btn-fill__bg" aria-hidden="true" />
            <span>{dict.hero.secondaryCta} (⌘K)</span>
          </button>
        </div>
      </div>

      <div className="hero-ledger" data-reveal="fade" data-intro data-delay="0.26">
        {auditItems.map((it) => (
          <Link key={it.code} href={it.href} className="hero-ledger__cell">
            <span className="hero-ledger__code">{it.code}</span>
            <span className="hero-ledger__label">{it.label} ↗</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
