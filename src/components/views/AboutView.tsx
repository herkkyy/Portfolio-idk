import Image from "next/image";
import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { InkSignature } from "@/components/record/InkSignature";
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

// Deterministic activity cells representing verified semester build & lab cadence
const TELEMETRY_CELLS = [
  1, 2, 1, 3, 2, 0, 1, 2, 4, 3, 1, 2, 3, 4, 2, 1,
  2, 3, 4, 2, 1, 2, 3, 1, 2, 4, 3, 2, 1, 3, 4, 2,
  0, 1, 3, 2, 4, 3, 1, 2, 3, 2, 4, 3, 2, 4, 3, 1,
  2, 4, 2, 1, 3, 2, 4, 3, 1, 2, 3, 4, 3, 2, 4, 3,
];

export function AboutView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const A = dict.aboutPage;

  return (
    <article className="about-office">
      <section className="office-desk">
        <div
          className="postcard"
          data-reveal="up"
          data-cursor={lang === "id" ? "KARTU" : "STAMP"}
        >
          <div className="postcard__stamp">
            <div className="postcard__stamp-inner">
              <Image
                src={SITE_META.portrait}
                alt={SITE_META.name}
                width={720}
                height={900}
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 860px) 62vw, 240px"
                className="postcard__img"
                data-critical
              />
              <span className="postcard__caption">RIZKY A. HERLY</span>
            </div>
          </div>

          <div className="postcard__body">
            <div className="postcard__top">
              <svg
                className="postcard__postmark"
                viewBox="0 0 180 64"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="32" cy="32" r="26" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 3" />
                <circle cx="32" cy="32" r="19" stroke="currentColor" strokeWidth="1" />
                <text x="32" y="29" textAnchor="middle" fontSize="6.5" fill="currentColor" fontFamily="monospace">
                  BANDUNG
                </text>
                <text x="32" y="38" textAnchor="middle" fontSize="6" fill="currentColor" fontFamily="monospace">
                  TEL-U · 26
                </text>
                <path d="M 66 20 Q 92 12, 118 20 T 170 20" stroke="currentColor" strokeWidth="1.2" />
                <path d="M 66 32 Q 92 24, 118 32 T 170 32" stroke="currentColor" strokeWidth="1.2" />
                <path d="M 66 44 Q 92 36, 118 44 T 170 44" stroke="currentColor" strokeWidth="1.2" />
              </svg>

              <div className="postcard__badges">
                <Link
                  href={prefixPath(lang, "/work")}
                  className="postcard__mini-btn"
                  aria-label={dict.nav.work}
                  title={dict.nav.work}
                >
                  04
                </Link>
                <Link
                  href={prefixPath(lang, "/record")}
                  className="postcard__mini-btn"
                  aria-label={dict.nav.ledger}
                  title={dict.nav.ledger}
                >
                  07
                </Link>
              </div>
            </div>

            <h1 className="postcard__title">{SITE_META.name}</h1>
            <p className="postcard__lead">{A.lead}</p>

            <div className="postcard__socials">
              <a href={SITE_META.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              <a href={SITE_META.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a href={SITE_META.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              <a href={`mailto:${SITE_META.email}`}>Email</a>
            </div>

            <div className="postcard__foot">
              <a
                href={SITE_META.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-no-transition
                className="postcard__pill"
              >
                {dict.aboutHome.cvLabel}
              </a>
              <span className="postcard__route">BANDUNG · TELKOM UNIV</span>
            </div>
          </div>
        </div>

        <div className="office-side">
          <aside className="telemetry-card" aria-label="Profile telemetry">
            <div className="telemetry-card__head">
              <span>TELEMETRY::VERIFIED</span>
              <span className="telemetry-card__dot" aria-hidden="true" />
            </div>
            <div className="telemetry-card__rows">
              <div>
                <span>CAMPUS::</span>
                <strong>TELKOM UNIVERSITY</strong>
              </div>
              <div>
                <span>PROGRAM::</span>
                <strong>S1 INFORMATION SYSTEMS</strong>
              </div>
              <div>
                <span>POS::</span>
                <strong>06°58&apos;S / 107°37&apos;E · BDG</strong>
              </div>
              <div>
                <span>AWARD::</span>
                <strong>1ST PLACE MOTIONHACK 5.0</strong>
              </div>
            </div>
            <div className="telemetry-matrix" aria-hidden="true">
              {TELEMETRY_CELLS.map((lvl, i) => (
                <span key={i} className={`telemetry-cell telemetry-cell--${lvl}`} />
              ))}
            </div>
          </aside>

          <div className="office-notes">
            <span className="office-notes__kicker">FOCUS::2026</span>
            <strong>{dict.hero.roleLine}</strong>
            <p>
              Laravel 11/12 · MySQL · 15-Table WMS ERD · Digital Business &amp;
              Product Discovery
            </p>
          </div>
        </div>
      </section>

      <section className="about-story" data-reveal="up">
        <div className="about-story__prose">
          {A.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
          <div className="about-signoff">
            <p className="dossier-signoff__word">
              {lang === "id" ? "Tertanda," : "Sincerely,"}
            </p>
            <InkSignature lang={lang} />
          </div>
        </div>

        <div className="about-story__meta">
          <div className="case-callout">
            <strong className="case-callout__head">{A.guardrailTitle}</strong>
            <p>{A.guardrailBody}</p>
          </div>

          <div className="case-highlights">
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
        </div>
      </section>

      <section className="about-stack-section" data-reveal="up">
        <div className="about-stack-section__head">
          <h2>{A.stackTitle}</h2>
          <Link href={prefixPath(lang, "/record")} className="btn-fill btn-fill--ghost" data-fill>
            <span className="btn-fill__bg" aria-hidden="true" />
            <span>{dict.nav.ledger}</span>
          </Link>
        </div>

        <div className="pitch-pillars" data-stack-field>
          {FULL_STACK_GROUPS.map((grp) => (
            <div key={grp.titleEn} className="pitch-pillar">
              <h3>{lang === "id" ? grp.titleId : grp.titleEn}</h3>
              <div className="work-row__stack">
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
