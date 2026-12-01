"use client";

import { useState } from "react";
import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { prefixPath } from "@/data/site";
import type { SiteDictionary } from "@/data/types";

export function ExperienceLedgerBand({ dict }: { dict: SiteDictionary }) {
  const { ledger } = dict;
  const [tab, setTab] = useState<"work" | "org">("work");
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    "motionlab": true,
    "eisd-practicum": true,
  });

  const toggle = (id: string) =>
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <section id="ledger" className="band band--paper ledger-band">
      <div className="band-head">
        <h2 className="band-title" data-split="lines">
          {ledger.heading}
        </h2>
        <p className="band-meta">{ledger.meta}</p>
      </div>

      <div className="ledger-tabs" role="tablist" aria-label={ledger.heading}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "work"}
          className={`ledger-tab ${tab === "work" ? "is-active" : ""}`}
          onClick={() => setTab("work")}
        >
          {ledger.tabWork}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "org"}
          className={`ledger-tab ${tab === "org" ? "is-active" : ""}`}
          onClick={() => setTab("org")}
        >
          {ledger.tabOrg}
        </button>
      </div>

      {tab === "work" ? (
        <div className="ledger-rows">
          {ledger.workItems.map((item) => {
            const open = !!openIds[item.id];
            return (
              <div key={item.id} className="ledger-item">
                <button
                  type="button"
                  className="ledger-trigger"
                  aria-expanded={open}
                  onClick={() => toggle(item.id)}
                >
                  <div>
                    <span className="ledger-trigger__title">{item.role}</span>
                    <span className="ledger-trigger__org">
                      {item.org} · {item.scopeBadge}
                    </span>
                  </div>
                  <p className="ledger-trigger__hook">{item.hook}</p>
                  <span className="ledger-trigger__period">{item.period}</span>
                  <span className="ledger-trigger__btn">
                    {open ? ledger.collapseLabel : ledger.expandLabel}
                  </span>
                </button>

                {open ? (
                  <div className="ledger-panel">
                    <ul className="ledger-bullets">
                      {item.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                    {item.guardrailNote ? (
                      <p className="ledger-note">{item.guardrailNote}</p>
                    ) : null}
                    <div className="work-row__stack">
                      {item.skills.map((sk) => (
                        <span key={sk} className="stack-pill">
                          <BrandIcon brand={sk} size={13} />
                          <span>{sk.toUpperCase()}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="ledger-rows">
          {ledger.orgGroups.map((grp) => {
            const open = !!openIds[grp.id];
            return (
              <div key={grp.id} className="ledger-item">
                <button
                  type="button"
                  className="ledger-trigger"
                  aria-expanded={open}
                  onClick={() => toggle(grp.id)}
                >
                  <div>
                    <span className="ledger-trigger__title">{grp.org}</span>
                    <span className="ledger-trigger__org">
                      {grp.headlineRole}
                    </span>
                  </div>
                  <p className="ledger-trigger__hook">{grp.hook}</p>
                  <span className="ledger-trigger__period">
                    {grp.periodSummary}
                  </span>
                  <span className="ledger-trigger__btn">
                    {open ? ledger.collapseLabel : ledger.expandLabel}
                  </span>
                </button>

                {open ? (
                  <div className="ledger-panel">
                    {grp.separationNote ? (
                      <p className="ledger-note">{grp.separationNote}</p>
                    ) : null}
                    <div className="subrecords-grid">
                      {grp.records.map((rec, i) => {
                        const resolvedHref = rec.anchorHref
                          ? rec.anchorHref.startsWith("#")
                            ? prefixPath(dict.lang, rec.anchorHref)
                            : rec.anchorHref
                          : null;
                        return (
                          <article key={i} className="subrecord-card">
                            <div className="subrecord-card__top">
                              <span>{rec.period}</span>
                              {rec.status && rec.statusLabel ? (
                                <span
                                  className={`status-pill status-pill--${rec.status}`}
                                >
                                  {rec.statusLabel}
                                </span>
                              ) : null}
                            </div>
                            <h4>{rec.title}</h4>
                            <p>{rec.detail}</p>
                            {resolvedHref && rec.anchorLabel ? (
                              <Link href={resolvedHref} className="subrecord-link">
                                {rec.anchorLabel} →
                              </Link>
                            ) : null}
                          </article>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
