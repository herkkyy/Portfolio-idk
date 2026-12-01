import { ImageResponse } from "next/og";
import { SITE_META } from "@/data/site";

export const alt = `${SITE_META.name} · Information Systems, Backend & Product`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "54px 64px",
          background: "#f3f0e7",
          color: "#121212",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 20,
            color: "#55524b",
          }}
        >
          <span>{SITE_META.name} · herky.</span>
          <span>TELKOM UNIVERSITY · BANDUNG</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 118,
              fontWeight: 900,
              letterSpacing: "-0.045em",
              lineHeight: 0.9,
              color: "#121212",
            }}
          >
            RIZKY HERLY
          </div>
          <div
            style={{
              fontSize: 30,
              fontWeight: 600,
              color: "#2541ff",
              maxWidth: 920,
            }}
          >
            Information Systems · Backend, Relational Schemas & Digital Business
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid rgba(18,18,18,0.16)",
            paddingTop: 22,
            fontSize: 20,
            color: "#55524b",
          }}
        >
          <span>ObatIn (1st Place) · Warehouse Track · CMS Pelita Bahagia</span>
          <span style={{ color: "#121212", fontWeight: 700 }}>
            {SITE_META.email}
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
