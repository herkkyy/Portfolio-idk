"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { OrgBooksStage } from "@/components/record/OrgBooksStage";
import {
  getDossierUiLabels,
  getExperienceDossierBooks,
} from "@/data/dossiers";
import { getDictionary, prefixPath } from "@/data/site";
import type { Lang } from "@/data/types";

const ParticlePortrait = dynamic(
  () =>
    import("@/components/record/ParticlePortrait").then(
      (m) => m.ParticlePortrait
    ),
  { ssr: false }
);

export function RecordView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const L = dict.ledger;
  const books = getExperienceDossierBooks(lang);
  const uiLabels = getDossierUiLabels(lang);

  return (
    <article className="record-page">
      <Link href={prefixPath(lang, "/")} className="case-back">
        <span aria-hidden="true">←</span>
        <span>{dict.nav.home}</span>
      </Link>

      <header className="subpage-head">
        <h1 className="subpage-title" data-split="lines" data-intro>
          {L.heading}
        </h1>
        <p className="subpage-sub">{L.meta}</p>
      </header>

      <ParticlePortrait lang={lang} labels={uiLabels} />

      <OrgBooksStage books={books} lang={lang} labels={uiLabels} />

      <details className="record-flat-archive">
        <summary className="record-flat-archive__summary">
          <span>{uiLabels.quickLedgerSummary}</span>
          <span className="work-tag">0{books.length}</span>
        </summary>

        <div className="record-list record-flat-archive__body">
          {books.map((book) => (
            <section key={book.id} className="record-card">
              <div className="record-card__head record-card__head--static">
                <div className="record-card__main">
                  <div className="record-card__line">
                    <span className="work-tag">{book.num}</span>
                    <h2 className="record-card__title">{book.org}</h2>
                    <span className="work-tag">{book.scopeBadge}</span>
                  </div>
                  <p className="record-card__org">
                    {book.role} · <span>{book.period}</span>
                  </p>
                  <p className="record-card__hook">{book.tldr}</p>
                </div>
              </div>

              <div className="record-card__body">
                {book.guardrailNote ? (
                  <div className="case-callout">{book.guardrailNote}</div>
                ) : null}

                <div className="org-subrecords">
                  {book.chapters.map((ch) => (
                    <div key={ch.id} className="org-subrecord">
                      <div className="org-subrecord__top">
                        <strong>
                          {ch.num} · {ch.title}
                        </strong>
                        <div className="org-subrecord__chips">
                          {ch.statusLabel ? (
                            <span
                              className={`status-chip status-chip--${
                                ch.status || "executed"
                              }`}
                            >
                              {ch.statusLabel}
                            </span>
                          ) : null}
                          <span className="org-subrecord__period">
                            {ch.period}
                          </span>
                        </div>
                      </div>
                      <p>{ch.body}</p>
                      {ch.routeHref && ch.routeLabel ? (
                        <Link href={ch.routeHref} className="org-subrecord__link">
                          {ch.routeLabel}
                        </Link>
                      ) : null}
                    </div>
                  ))}
                </div>

                {book.skills.length > 0 ? (
                  <div className="work-row__stack">
                    {book.skills.map((sk) => (
                      <span key={sk} className="stack-pill">
                        <BrandIcon brand={sk} size={14} />
                        <span>{sk}</span>
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </section>
          ))}
        </div>
      </details>
    </article>
  );
}
