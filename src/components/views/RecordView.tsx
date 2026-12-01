"use client";

import { useState } from "react";
import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { getDictionary } from "@/data/site";
import type { Lang } from "@/data/types";

export function RecordView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const L = dict.ledger;
  const [tab, setTab] = useState<"work" | "org">("work");
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    "eisd-practicum": true,
    motionlab: true,
  });

  const toggle = (id: string) =>
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <section className="page-container record-page">
      <header className="page-head" data-intro>
        <div>
          <p className="page-head__kicker">{L.meta}</p>
          <h1 className="page-head__title">{L.heading}</h1>
        </div>

        <div className="mode-dock" role="tablist" aria-label={L.heading}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "work"}
            className={`mode-dock__btn ${tab === "work" ? "is-on" : ""}`}
            onClick={() => setTab("work")}
          >
            {L.tabWork}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "org"}
            className={`mode-dock__btn ${tab === "org" ? "is-on" : ""}`}
            onClick={() => setTab("org")}
          >
            {L.tabOrg}
          </button>
        </div>
      </header>

      {tab === "work" ? (
        <div className="record-stack">
          {L.workItems.map((item) => {
            const open = !!openIds[item.id];
            return (
              <article key={item.id} className="record-card">
                <button
                  type="button"
                  className="record-card__head"
                  aria-expanded={open}
                  onClick={() => toggle(item.id)}
                >
                  <div className="record-card__main">
                    <span className="record-card__period">{item.period}</span>
                    <h2 className="record-card__title">{item.role}</h2>
                    <span className="record-card__org">{item.org}</span>
                  </div>

                  <div className="record-card__right">
                    <span className="lab-tag">{item.scopeBadge}</span>
                    <span className="record-card__toggle" aria-hidden="true">
                      {open ? L.collapseLabel : L.expandLabel}
                    </span>
                  </div>
                </button>

                <p className="record-card__hook">{item.hook}</p>

                {open ? (
                  <div className="record-card__body">
                    <ul className="record-bullets">
                      {item.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>

                    {item.guardrailNote ? (
                      <p className="record-guardrail">{item.guardrailNote}</p>
                    ) : null}

                    <div className="stack-row">
                      {item.skills.map((sk) => (
                        <span key={sk} className="stack-pill">
                          <BrandIcon brand={sk} size={13} />
                          <span>{sk.toUpperCase()}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="record-stack">
          {L.orgGroups.map((grp) => {
            const open = openIds[grp.id] ?? true;
            return (
              <article key={grp.id} className="record-card">
                <button
                  type="button"
                  className="record-card__head"
                  aria-expanded={open}
                  onClick={() => toggle(grp.id)}
                >
                  <div className="record-card__main">
                    <span className="record-card__period">
                      {grp.periodSummary}
                    </span>
                    <h2 className="record-card__title">{grp.org}</h2>
                    <span className="record-card__org">{grp.headlineRole}</span>
                  </div>

                  <div className="record-card__right">
                    <span className="record-card__toggle" aria-hidden="true">
                      {open ? L.collapseLabel : L.expandLabel}
                    </span>
                  </div>
                </button>

                <p className="record-card__hook">{grp.hook}</p>

                {grp.separationNote ? (
                  <p className="record-guardrail">{grp.separationNote}</p>
                ) : null}

                {open ? (
                  <div className="org-timeline">
                    {grp.records.map((rec) => (
                      <div key={rec.title} className="org-stage">
                        <div className="org-stage__top">
                          <strong>{rec.title}</strong>
                          <div className="org-stage__badges">
                            <span className="org-stage__period">
                              {rec.period}
                            </span>
                            {rec.statusLabel ? (
                              <span
                                className={`status-pill status-pill--${
                                  rec.status || "executed"
                                }`}
                              >
                                {rec.statusLabel}
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <p className="org-stage__detail">{rec.detail}</p>

                        {rec.anchorHref && rec.anchorLabel ? (
                          <Link
                            href={rec.anchorHref}
                            className="inline-route-link"
                          >
                            {rec.anchorLabel}
                          </Link>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
