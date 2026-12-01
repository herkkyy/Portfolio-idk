"use client";

import { useState } from "react";
import type { Lang } from "@/data/types";

type Domain = "all" | "rbac" | "inbound" | "qc" | "opname";

interface TableNode {
  name: string;
  domain: Exclude<Domain, "all">;
  x: number;
  y: number;
  cols: string[];
}

const TABLES: TableNode[] = [
  { name: "roles", domain: "rbac", x: 24, y: 26, cols: ["PK id", "name", "description"] },
  { name: "users", domain: "rbac", x: 24, y: 152, cols: ["PK id", "FK role_id", "name · email"] },
  { name: "activity_logs", domain: "rbac", x: 24, y: 286, cols: ["PK id", "FK user_id", "action · model_type", "old_values · new_values"] },

  { name: "warehouses", domain: "inbound", x: 274, y: 26, cols: ["PK id", "code (unique)", "name · status"] },
  { name: "locations", domain: "inbound", x: 274, y: 152, cols: ["PK id", "FK warehouse_id", "zone · rack_code", "capacity · status"] },
  { name: "vendors", domain: "inbound", x: 274, y: 298, cols: ["PK id", "code (unique)", "name · city"] },

  { name: "products", domain: "inbound", x: 534, y: 26, cols: ["PK id", "sku (unique)", "stock_qty · min_stock", "unit · status"] },
  { name: "product_locations", domain: "inbound", x: 534, y: 170, cols: ["PK id", "FK product_id", "FK location_id", "qty_stored"] },
  { name: "inbound", domain: "inbound", x: 534, y: 304, cols: ["PK id", "FK product_id · vendor_id", "FK received_by", "qty · batch_no"] },

  { name: "qc_inspections", domain: "qc", x: 804, y: 26, cols: ["PK id", "FK inbound_id · product_id", "FK inspector_id", "status (pass/fail/partial)"] },
  { name: "qc_parameters", domain: "qc", x: 804, y: 176, cols: ["PK id", "FK qc_inspection_id", "parameter_name", "expected · actual · result"] },
  { name: "reject_items", domain: "qc", x: 804, y: 320, cols: ["PK id", "FK inbound_id · product_id", "qty_rejected", "category (reject/quarantine)"] },

  { name: "stock_opnames", domain: "opname", x: 1074, y: 26, cols: ["PK id", "FK warehouse_id · created_by", "opname_number", "status · completed_at"] },
  { name: "stock_opname_details", domain: "opname", x: 1074, y: 176, cols: ["PK id", "FK stock_opname_id", "FK product_location_id", "system_qty · physical_qty"] },
  { name: "stock_adjustment_logs", domain: "opname", x: 1074, y: 320, cols: ["PK id", "FK stock_opname_id", "FK product_id · location_id", "adjustment_qty · type"] },
];

const EDGES: { from: [number, number]; to: [number, number]; domains: Exclude<Domain, "all">[] }[] = [
  { from: [120, 114], to: [120, 152], domains: ["rbac"] },
  { from: [120, 248], to: [120, 286], domains: ["rbac"] },
  { from: [370, 114], to: [370, 152], domains: ["inbound"] },
  { from: [484, 206], to: [534, 206], domains: ["inbound"] },
  { from: [635, 134], to: [635, 170], domains: ["inbound"] },
  { from: [484, 346], to: [534, 346], domains: ["inbound"] },
  { from: [234, 200], to: [534, 336], domains: ["rbac", "inbound"] },
  { from: [744, 340], to: [804, 86], domains: ["inbound", "qc"] },
  { from: [908, 136], to: [908, 176], domains: ["qc"] },
  { from: [744, 356], to: [804, 356], domains: ["inbound", "qc"] },
  { from: [484, 68], to: [1074, 68], domains: ["inbound", "opname"] },
  { from: [1180, 136], to: [1180, 176], domains: ["opname"] },
  { from: [744, 212], to: [1074, 212], domains: ["inbound", "opname"] },
  { from: [1180, 284], to: [1180, 320], domains: ["opname"] },
];

const FILTERS: Record<Lang, { key: Domain; label: string }[]> = {
  en: [
    { key: "all", label: "All 15 tables (Rizky's DB scope)" },
    { key: "rbac", label: "RBAC & audit" },
    { key: "inbound", label: "Inbound & rack capacity" },
    { key: "qc", label: "QC & quarantine" },
    { key: "opname", label: "Stock opname & adjustment" },
  ],
  id: [
    { key: "all", label: "Semua 15 tabel (cakupan DB Rizky)" },
    { key: "rbac", label: "RBAC & log audit" },
    { key: "inbound", label: "Inbound & kapasitas rak" },
    { key: "qc", label: "Inspeksi QC & karantina" },
    { key: "opname", label: "Stock opname & penyesuaian" },
  ],
};

export function WmsErdDiagram({
  lang,
  title,
  subtitle,
}: {
  lang: Lang;
  title: string;
  subtitle: string;
}) {
  const [domain, setDomain] = useState<Domain>("all");

  return (
    <div className="erd-card">
      <div className="erd-head">
        <div>
          <h3 className="erd-title">{title}</h3>
          <p className="erd-sub">{subtitle}</p>
        </div>
        <div className="erd-filters" role="group" aria-label={title}>
          {FILTERS[lang].map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setDomain(f.key)}
              className={`erd-chip ${domain === f.key ? "is-active" : ""}`}
              aria-pressed={domain === f.key}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="erd-scroll" tabIndex={0} role="region" aria-label={title}>
        <svg viewBox="0 0 1310 445" className="erd-svg" role="img" aria-label={title}>
          <defs>
            <marker id="erd-dot" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="6" markerHeight="6">
              <circle cx="4" cy="4" r="3" fill="#2541ff" />
            </marker>
          </defs>

          {EDGES.map((e, idx) => {
            const active = domain === "all" || e.domains.includes(domain);
            const midX = (e.from[0] + e.to[0]) / 2;
            const d = `M ${e.from[0]} ${e.from[1]} C ${midX} ${e.from[1]}, ${midX} ${e.to[1]}, ${e.to[0]} ${e.to[1]}`;
            return (
              <path
                key={idx}
                d={d}
                fill="none"
                stroke={active ? "#2541ff" : "rgba(243,240,231,0.12)"}
                strokeWidth={active ? 1.5 : 1}
                strokeDasharray={active ? undefined : "4 4"}
                markerEnd={active ? "url(#erd-dot)" : undefined}
              />
            );
          })}

          {TABLES.map((t) => {
            const active = domain === "all" || t.domain === domain;
            const h = 34 + t.cols.length * 19;
            return (
              <g key={t.name} opacity={active ? 1 : 0.28} transform={`translate(${t.x}, ${t.y})`}>
                <rect
                  width="210"
                  height={h}
                  fill="#121212"
                  stroke={active ? "rgba(243,240,231,0.34)" : "rgba(243,240,231,0.12)"}
                  strokeWidth="1"
                />
                <rect
                  width="210"
                  height="26"
                  fill={active && domain !== "all" ? "#2541ff" : "#1f2026"}
                />
                <text
                  x="10"
                  y="17"
                  fill="#f3f0e7"
                  fontSize="11.5"
                  fontWeight="600"
                  fontFamily="var(--font-mono), monospace"
                >
                  {t.name}
                </text>
                {t.cols.map((c, ci) => (
                  <text
                    key={ci}
                    x="10"
                    y={44 + ci * 18}
                    fill={c.startsWith("PK") ? "#ff5b2e" : c.startsWith("FK") ? "#8fa2ff" : "#cbc7bc"}
                    fontSize="10.2"
                    fontFamily="var(--font-mono), monospace"
                  >
                    {c}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="erd-mobile-list" role="list" aria-label={title}>
        {TABLES.filter((t) => domain === "all" || t.domain === domain).map((t) => (
          <div key={t.name} className="erd-mobile-item" role="listitem">
            <div className="erd-mobile-item__head">
              <strong className="erd-mobile-item__name">{t.name}</strong>
              <span className="erd-mobile-item__domain">{t.domain.toUpperCase()}</span>
            </div>
            <div className="erd-mobile-item__cols">
              {t.cols.map((c, ci) => (
                <span
                  key={ci}
                  className={
                    c.startsWith("PK")
                      ? "erd-col--pk"
                      : c.startsWith("FK")
                        ? "erd-col--fk"
                        : "erd-col--std"
                  }
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
