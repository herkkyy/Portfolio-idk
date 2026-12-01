import Image from "next/image";
import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { ExperienceLedgerBand } from "@/components/home/ExperienceLedgerBand";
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

export function AboutView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const A = dict.aboutPage;

  return (
    <>
      <article className="about-article band--paper">
        <Link href={prefixPath(lang, "/")} className="case-back">
          <span aria-hidden="true">←</span>
          <span>{lang === "id" ? "Beranda" : "Home"}</span>
        </Link>

        <h1 className="case-head-title" data-split="lines" data-intro>
          {A.title}
        </h1>
        <p className="case-head-sub">
          {A.lead}
        </p>

        <div className="about-home-grid" style={{ marginTop: "3rem" }}>
          <figure className="about-portrait-frame" data-reveal="clip">
            <Image
              src={SITE_META.portrait}
              alt={SITE_META.name}
              width={900}
              height={1125}
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 900px) 88vw, 38vw"
              className="about-portrait-img"
              data-critical
            />
          </figure>

          <div className="about-home-copy">
            {A.paragraphs.map((p, idx) => (
              <p key={idx} className="about-home-body" data-reveal="up">
                {p}
              </p>
            ))}

            <div className="case-callout" data-reveal="up">
              <strong style={{ display: "block", marginBottom: "0.3rem" }}>
                {A.guardrailTitle}
              </strong>
              <span>{A.guardrailBody}</span>
            </div>

            <div className="case-highlights" data-reveal="up">
              <div className="case-highlight">
                <span>{A.educationTitle}</span>
                <strong>{A.educationSchool}</strong>
              </div>
              <div className="case-highlight">
                <span>{lang === "id" ? "Program studi" : "Program"}</span>
                <strong>{A.educationDegree}</strong>
              </div>
              <div className="case-highlight">
                <span>{lang === "id" ? "Lokasi" : "Location"}</span>
                <strong>{A.educationLocation}</strong>
              </div>
            </div>

            <div className="about-home-actions" data-reveal="up">
              <a
                href={`mailto:${SITE_META.email}`}
                className="btn-fill"
                data-fill
              >
                <span className="btn-fill__bg" aria-hidden="true" />
                <span>{SITE_META.email}</span>
              </a>

              <a
                href={SITE_META.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-fill btn-fill--ghost"
                data-fill
                data-no-transition
              >
                <span className="btn-fill__bg" aria-hidden="true" />
                <span>{dict.aboutHome.cvLabel}</span>
              </a>
            </div>
          </div>
        </div>

        <section style={{ marginTop: "4rem" }} data-reveal="up">
          <h2
            style={{
              fontFamily: "var(--f-display)",
              fontWeight: 800,
              fontSize: "var(--t-l)",
              marginBottom: "1.5rem",
            }}
          >
            {A.stackTitle}
          </h2>
          <div className="pitch-pillars">
            {FULL_STACK_GROUPS.map((grp) => (
              <div key={grp.titleEn} className="pitch-pillar">
                <h3>{lang === "id" ? grp.titleId : grp.titleEn}</h3>
                <div
                  className="work-row__stack"
                  style={{ marginTop: "0.75rem" }}
                >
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

      <ExperienceLedgerBand dict={dict} />
    </>
  );
}
