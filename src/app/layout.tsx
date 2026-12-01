import type { Metadata } from "next";
import { displayFont, monoFont } from "./fonts";
import { AppShell } from "@/components/ClientOverlays";
import { getDictionary, SITE_META } from "@/data/site";
import "./globals.css";

const en = getDictionary("en");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_META.url),
  title: {
    default: en.meta.title,
    template: `%s | ${SITE_META.name}`,
  },
  description: en.meta.description,
  alternates: {
    canonical: "./",
    languages: {
      en: "/",
      id: "/id",
    },
  },
  openGraph: {
    type: "website",
    siteName: SITE_META.name,
    title: en.meta.title,
    description: en.meta.description,
    url: SITE_META.url,
  },
  twitter: {
    card: "summary_large_image",
    title: en.meta.title,
    description: en.meta.description,
  },
};

const bootFlags = `(function(){var d=document.documentElement;d.classList.add('js');if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion');if(location.pathname==='/id'||location.pathname.indexOf('/id/')===0)d.lang='id';})();`;

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_META.name,
  alternateName: "Herky",
  jobTitle: "Information Systems Undergraduate · Backend & Digital Business",
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "Telkom University",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bandung",
    addressCountry: "ID",
  },
  url: SITE_META.url,
  email: `mailto:${SITE_META.email}`,
  sameAs: [SITE_META.github, SITE_META.linkedin, SITE_META.instagram],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${monoFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootFlags }} />
      </head>
      <body>
        <div id="curtain" aria-hidden="true">
          <div className="curtain__panel">
            <span className="curtain__label" data-curtain-label>
              INDEX
            </span>
          </div>
        </div>

        <div id="cursor" aria-hidden="true">
          <span data-cursor-label />
        </div>

        <AppShell>{children}</AppShell>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
