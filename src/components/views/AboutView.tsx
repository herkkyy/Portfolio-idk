import Link from "next/link";
import { AboutDesk } from "@/components/about/AboutDesk";
import { HobbyStack } from "@/components/about/HobbyGallery";
import { BrandIcon } from "@/components/BrandIcon";
import { getDictionary, prefixPath } from "@/data/site";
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
    <article className="about-office">
      <AboutDesk lang={lang} />
      <HobbyStack lang={lang} />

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
