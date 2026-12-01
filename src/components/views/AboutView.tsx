"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { getDictionary, prefixPath, SITE_META } from "@/data/site";
import type { BrandKey, Lang } from "@/data/types";

const FULL_STACK_GROUPS: {
  titleEn: string;
  titleId: string;
  items: { key: BrandKey; name: string }[];
}[] = [
  {
    titleEn: "Backend & relational databases",
    titleId: "Backend & database relasional",
    items: [
      { key: "laravel", name: "Laravel 11 & 12" },
      { key: "php", name: "PHP 8.2+" },
      { key: "mysql", name: "MySQL" },
      { key: "sql", name: "DDL/DML, Joins, Triggers, Procedures" },
      { key: "livewire", name: "Livewire 3 & Volt" },
      { key: "midtrans", name: "Midtrans PHP SDK (prototype)" },
    ],
  },
  {
    titleEn: "Web, mobile collaboration & tooling",
    titleId: "Web, kolaborasi mobile & perangkat kerja",
    items: [
      { key: "tailwind", name: "Tailwind CSS" },
      { key: "vite", name: "Vite" },
      { key: "git", name: "Git Branching" },
      { key: "github", name: "GitHub Collaboration" },
      { key: "flutter", name: "Flutter (team MVP sync)" },
      { key: "figma", name: "Figma & PRD" },
    ],
  },
  {
    titleEn: "Programmatic motion, PR & operations",
    titleId: "Programmatic motion, PR & operasional",
    items: [
      { key: "remotion", name: "Remotion (React video)" },
      { key: "claude", name: "Claude Code (for Remotion)" },
      { key: "capcut", name: "CapCut (campaign editing)" },
      { key: "jira", name: "Jira" },
      { key: "slack", name: "Slack" },
    ],
  },
];

// Deterministic activity cells representing real academic & lab milestones across 2025-2026
const TELEMETRY_CELLS = [
  1, 2, 1, 0, 2, 3, 1, 2, 0, 1, 3, 4, 2, 1, 2, 3,
  0, 1, 3, 2, 4, 3, 2, 1, 2, 3, 4, 3, 2, 4, 3, 2,
  1, 2, 4, 3, 2, 1, 3, 4, 2, 1, 3, 2, 4, 3, 2, 4,
];

export function AboutView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const A = dict.aboutPage;
  const [wibTime, setWibTime] = useState<string>("--:-- WIB");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const sync = () => setWibTime(`${fmt.format(new Date())} WIB`);
    sync();
    const id = setInterval(sync, 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <article className="page-container about-workbench">
      <header className="page-head" data-intro>
        <div>
          <p className="page-head__kicker">
            {A.educationSchool} · {A.educationLocation}
          </p>
          <h1 className="page-head__title">{A.title}</h1>
        </div>
        <Link
          href={prefixPath(lang, "/record")}
          className="inline-route-link"
        >
          {lang === "id" ? "Buka rekam jejak lengkap" : "Open full experience record"}
        </Link>
      </header>

      {/* Carter Ogunsola "Front Office" Workbench: Postage-Stamp Postcard + TELEMETRY::LIVE */}
      <div className="workbench-desk" data-reveal="up">
        <div className="postcard">
          <div className="postcard__stamp-wrap">
            <div className="postcard__stamp">
              <Image
                src={SITE_META.portrait}
                alt={SITE_META.name}
                width={640}
                height={800}
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 900px) 60vw, 240px"
                className="postcard__photo"
                data-critical
              />
              <span className="postcard__stamp-caption" aria-hidden="true">
                RIZKY HERLY · ID
              </span>
            </div>
          </div>

          <div className="postcard__body">
            <div className="postcard__postmarks" aria-hidden="true">
              <span className="postmark-ring">TEL-U · S1 SI</span>
              <span className="postmark-ring">BANDUNG · 2026</span>
            </div>

            <p className="postcard__lead">{A.lead}</p>

            <div className="postcard__socials">
              <a
                href={SITE_META.github}
                target="_blank"
                rel="noopener noreferrer"
                className="postcard__social"
              >
                <BrandIcon brand="github" size={15} />
                <span>GitHub</span>
              </a>
              <a
                href={SITE_META.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="postcard__social"
              >
                <span>LinkedIn</span>
              </a>
              <a
                href={SITE_META.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="postcard__social"
              >
                <span>Instagram</span>
              </a>
            </div>

            <div className="postcard__foot">
              <div className="postcard__actions">
                <a
                  href={SITE_META.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-fill"
                  data-fill
                  data-no-transition
                >
                  <span className="btn-fill__bg" aria-hidden="true" />
                  <span>{dict.aboutHome.cvLabel}</span>
                </a>
                <a
                  href={`mailto:${SITE_META.email}`}
                  className="btn-fill btn-fill--ghost"
                  data-fill
                >
                  <span className="btn-fill__bg" aria-hidden="true" />
                  <span>{SITE_META.email}</span>
                </a>
              </div>
              <span className="postcard__route" aria-hidden="true">
                BANDUNG {"->"} INDONESIA
              </span>
            </div>
          </div>
        </div>

        {/* TELEMETRY::LIVE Card */}
        <aside className="telemetry-card" aria-label="Live profile telemetry">
          <div className="telemetry-card__head">
            <span>TELEMETRY::LIVE</span>
            <span className="telemetry-card__dot" aria-hidden="true" />
          </div>

          <dl className="telemetry-card__rows">
            <div>
              <dt>LOCAL::</dt>
              <dd>{wibTime}</dd>
            </div>
            <div>
              <dt>POS::</dt>
              <dd>6°58&apos;S / 107°37&apos;E · BDG</dd>
            </div>
            <div>
              <dt>DEGREE::</dt>
              <dd>{A.educationDegree}</dd>
            </div>
            <div>
              <dt>STATUS::</dt>
              <dd>OPEN_TO_WORK</dd>
            </div>
            <div>
              <dt>VERIFIED::</dt>
              <dd>03 BUILDS · 15 WMS TABLES · 04 REELS</dd>
            </div>
          </dl>

          <div className="telemetry-matrix" aria-hidden="true">
            {TELEMETRY_CELLS.map((lvl, idx) => (
              <span
                key={idx}
                className={`telemetry-cell telemetry-cell--${lvl}`}
              />
            ))}
          </div>
        </aside>
      </div>

      {/* Narrative + Attribution Standard */}
      <div className="about-narrative-grid" data-reveal="up">
        <div className="about-narrative-copy">
          {A.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="case-callout">
          <strong className="about-guardrail-title">{A.guardrailTitle}</strong>
          <p>{A.guardrailBody}</p>
        </div>
      </div>

      {/* Technical & Production Stack */}
      <section className="about-stack-section" data-reveal="up">
        <h2 className="section-bar__title">{A.stackTitle}</h2>
        <div className="pitch-pillars" style={{ marginTop: "1.25rem" }}>
          {FULL_STACK_GROUPS.map((grp) => (
            <div key={grp.titleEn} className="pitch-pillar">
              <h3>{lang === "id" ? grp.titleId : grp.titleEn}</h3>
              <div className="stack-row" style={{ marginTop: "0.85rem" }}>
                {grp.items.map((it) => (
                  <span key={it.name} className="stack-pill">
                    <BrandIcon brand={it.key} size={14} />
                    <span>{it.name}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
