import Link from "next/link";
import { prefixPath } from "@/data/site";
import type { SiteDictionary } from "@/data/types";

export function HeroBand({ dict }: { dict: SiteDictionary }) {
  const isId = dict.lang === "id";

  return (
    <section id="top" className="hero-calm">
      <div className="hero-calm__inner">
        <p className="hero-calm__kicker" data-intro>
          <span>{dict.hero.fullName}</span>
          <span aria-hidden="true">·</span>
          <span>{dict.hero.universityLine}</span>
        </p>

        <h1 className="hero-calm__title" data-intro>
          {dict.hero.statement}{" "}
          <span className="hero-calm__accent">{dict.hero.accentPhrase}</span>
        </h1>

        <div className="hero-calm__foot" data-intro>
          <div className="hero-calm__actions">
            <Link
              href={prefixPath(dict.lang, "/work")}
              className="btn-fill"
              data-fill
            >
              <span className="btn-fill__bg" aria-hidden="true" />
              <span>{dict.hero.primaryCta}</span>
            </Link>

            <Link
              href={prefixPath(dict.lang, "/about")}
              className="btn-fill btn-fill--ghost"
              data-fill
            >
              <span className="btn-fill__bg" aria-hidden="true" />
              <span>{dict.hero.secondaryCta}</span>
            </Link>
          </div>

          <p className="hero-calm__ripple-note">
            {isId
              ? "Klik latar kertas untuk riak tinta · ⌘K pintasan cepat"
              : "Click paper background for ink ripple · ⌘K quick jump"}
          </p>
        </div>
      </div>
    </section>
  );
}
