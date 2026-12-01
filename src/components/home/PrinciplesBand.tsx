import Link from "next/link";
import { prefixPath } from "@/data/site";
import type { SiteDictionary } from "@/data/types";

export function PrinciplesBand({ dict }: { dict: SiteDictionary }) {
  return (
    <section id="principles" className="band band--paper principles-band">
      <div className="band-head">
        <h2 className="band-title" data-split="lines">
          {dict.principlesHeading}
        </h2>
        <p className="band-meta">{dict.principlesMeta}</p>
      </div>

      <div className="principles-list">
        {dict.principles.map((p) => {
          const resolvedHref = p.href.startsWith("#")
            ? prefixPath(dict.lang, p.href)
            : p.href;
          return (
            <Link
              key={p.num}
              href={resolvedHref}
              className="principle-row"
              data-reveal="up"
            >
              <div>
                <span className="principle-num">{p.num}</span>
                <h3 className="principle-title">{p.title}</h3>
                <p className="principle-body">{p.summary}</p>
              </div>
              <span className="principle-cta">
                <span>{p.proofLabel}</span>
                <span className="principle-cta__arrow" aria-hidden="true">
                  →
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
