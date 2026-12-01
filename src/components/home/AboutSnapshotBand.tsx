import Image from "next/image";
import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { prefixPath, SITE_META } from "@/data/site";
import type { BrandKey, SiteDictionary } from "@/data/types";

const STACK_LIST: { key: BrandKey; label: string }[] = [
  { key: "laravel", label: "Laravel 11 & 12" },
  { key: "php", label: "PHP 8.2+" },
  { key: "mysql", label: "MySQL & SQL" },
  { key: "livewire", label: "Livewire 3 & Volt" },
  { key: "tailwind", label: "Tailwind CSS" },
  { key: "git", label: "Git & GitHub" },
  { key: "remotion", label: "Remotion" },
  { key: "claude", label: "Claude Code" },
  { key: "capcut", label: "CapCut" },
  { key: "figma", label: "Figma & PRD" },
  { key: "jira", label: "Jira" },
  { key: "slack", label: "Slack" },
];

export function AboutSnapshotBand({ dict }: { dict: SiteDictionary }) {
  const { aboutHome } = dict;

  return (
    <section id="about-home" className="band band--paper about-home-band">
      <div className="about-home-grid">
        <figure className="about-portrait-frame" data-reveal="clip">
          <Image
            src={SITE_META.portrait}
            alt={SITE_META.name}
            width={900}
            height={1125}
            sizes="(max-width: 900px) 88vw, 38vw"
            className="about-portrait-img"
            data-parallax="0.06"
          />
        </figure>

        <div className="about-home-copy">
          <h2 className="about-home-title" data-split="lines">
            {aboutHome.heading}
          </h2>
          <p className="about-home-lead" data-reveal="up">
            {aboutHome.lead}
          </p>
          <p className="about-home-body" data-reveal="up" data-delay="0.06">
            {aboutHome.body}
          </p>

          <div className="about-facts" data-reveal="up">
            {aboutHome.facts.map((f) => (
              <div key={f.label}>
                <span className="about-fact__val">{f.value}</span>
                <span className="about-fact__lbl">{f.label}</span>
              </div>
            ))}
          </div>

          <div className="about-home-actions" data-reveal="up">
            <Link
              href={prefixPath(dict.lang, "/about")}
              className="btn-fill"
              data-fill
            >
              <span className="btn-fill__bg" aria-hidden="true" />
              <span>{aboutHome.cta} →</span>
            </Link>

            <a
              href={SITE_META.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-fill btn-fill--ghost"
              data-fill
              data-no-transition
            >
              <span className="btn-fill__bg" aria-hidden="true" />
              <span>{aboutHome.cvLabel}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="brand-rail" aria-label="Verified tools and languages">
        {STACK_LIST.map((item) => (
          <span key={item.key} className="stack-pill">
            <BrandIcon brand={item.key} size={14} />
            <span>{item.label}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
