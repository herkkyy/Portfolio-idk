"use client";

import { useState } from "react";
import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { getDictionary, prefixPath } from "@/data/site";
import type { Lang } from "@/data/types";

export function RecordView({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  const L = dict.ledger;
  const [tab, setTab] = useState<"work" | "org">("work");
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    "oop-assistant": true,
    motionlab: true,
  });

  const toggle = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <article className="record-page">
      <Link href={prefixPath(lang, "/")} className="case-back">
        <span aria-hidden="true">←</span>
        <span>{dict.nav.home}</span>
      </Link>

      <header className="subpage-head">
        <h1 className="subpage-title">{L.heading}</h1>
        <p className="subpage-sub">{L.meta}</p>
      </header>

      <div
        className="record-tabs"
        role="tablist"
        aria-label={L.heading}
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "work"}
          className={`record-tab ${tab === "work" ? "is-active" : ""}`}
          onClick={() => setTab("work")}
        >
          {L.tabWork} (0{L.workItems.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "org"}
          className={`record-tab ${tab === "org" ? "is-active" : ""}`}
          onClick={() => setTab("org")}
        >
          {L.tabOrg} (0{L.orgGroups.length})
        </button>
      </div>

      {tab === "work" ? (
        <div className="record-list">
          {L.workItems.map((item) => {
            const open = !!openIds[item.id];
            return (
              <section key={item.id} className="record-card">
                <button
                  type="button"
                  className="record-card__head"
                  aria-expanded={open}
                  onClick={() => toggle(item.id)}
                >
                  <div className="record-card__main">
                    <div className="record-card__line">
                      <h2 className="record-card__title">{item.role}</h2>
                      <span className="work-tag">{item.scopeBadge}</span>
                    </div>
                    <p className="record-card__org">
                      {item.org} · <span>{item.period}</span>
                    </p>
                    <p className="record-card__hook">{item.hook}</p>
                  </div>
                  <span className="record-card__action">
                    {open ? L.collapseLabel : L.expandLabel}
                  </span>
                </button>

                {open ? (
                  <div className="record-card__body">
                    <ul className="record-bullets">
                      {item.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>

                    {item.guardrailNote ? (
                      <div className="case-callout">{item.guardrailNote}</div>
                    ) : null}

                    <div className="work-row__stack">
                      {item.skills.map((sk) => (
                        <span key={sk} className="stack-pill">
                          <BrandIcon brand={sk} size={14} />
                          <span>{sk}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="record-list">
          {L.orgGroups.map((grp) => {
            const open = !!openIds[grp.id];
            return (
              <section key={grp.id} className="record-card">
                <button
                  type="button"
                  className="record-card__head"
                  aria-expanded={open}
                  onClick={() => toggle(grp.id)}
                >
                  <div className="record-card__main">
                    <div className="record-card__line">
                      <h2 className="record-card__title">{grp.org}</h2>
                      <span className="work-tag">{grp.periodSummary}</span>
                    </div>
                    <p className="record-card__org">{grp.headlineRole}</p>
                    <p className="record-card__hook">{grp.hook}</p>
                  </div>
                  <span className="record-card__action">
                    {open ? L.collapseLabel : L.expandLabel}
                  </span>
                </button>

                {open ? (
                  <div className="record-card__body">
                    {grp.separationNote ? (
                      <div className="case-callout">{grp.separationNote}</div>
                    ) : null}

                    <div className="org-subrecords">
                      {grp.records.map((rec) => {
                        const targetHref =
                          rec.anchorHref === "#motionlab"
                            ? prefixPath(lang, "/motionlab")
                            : rec.anchorHref
                            ? prefixPath(lang, rec.anchorHref)
                            : undefined;

                        return (
                          <div key={`${rec.title}-${rec.period}`} className="org-subrecord">
                            <div className="org-subrecord__top">
                              <strong>{rec.title}</strong>
                              <div className="org-subrecord__chips">
                                {rec.statusLabel ? (
                                  <span
                                    className={`status-chip status-chip--${
                                      rec.status || "executed"
                                    }`}
                                  >
                                    {rec.statusLabel}
                                  </span>
                                ) : null}
                                <span className="org-subrecord__period">
                                  {rec.period}
                                </span>
                              </div>
                            </div>
                            <p>{rec.detail}</p>
                            {targetHref && rec.anchorLabel ? (
                              <Link href={targetHref} className="org-subrecord__link">
                                {rec.anchorLabel}
                              </Link>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      )}
    </article>
  );
}
