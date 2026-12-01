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
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: en.meta.title,
    description: en.meta.description,
    images: ["/opengraph-image"],
  },
};

const bootFlags = `(function(){var d=document.documentElement;d.classList.add('js');if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion');var t='dark';try{var s=localStorage.getItem('rh-theme');if(s==='light'||s==='dark')t=s;}catch(e){}d.dataset.theme=t;if(location.pathname==='/id'||location.pathname.indexOf('/id/')===0)d.lang='id';})();`;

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
      data-theme="dark"
      className={`${displayFont.variable} ${monoFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#1e1e1f" />
        <script dangerouslySetInnerHTML={{ __html: bootFlags }} />
      </head>
      <body>
        {/* Initial Session Broadcast Veil (This Was Major style) */}
        <div id="loader" className="major-veil" aria-hidden="true">
          <div className="major-veil__center" data-loader-out>
            <span className="major-veil__mark">HERKY.</span>
            <span className="major-veil__sub">SESSION · INDEX</span>
          </div>
          <div className="major-veil__track">
            <div className="major-veil__fill" data-veil-fill>
              <span className="major-veil__pct" data-loader-count>
                0 %
              </span>
            </div>
          </div>
        </div>

        {/* Route-to-Route Broadcast Veil (This Was Major style) */}
        <div id="curtain" className="major-veil major-veil--curtain" aria-hidden="true">
          <div className="major-veil__center" data-curtain-center>
            <span className="major-veil__mark">HERKY.</span>
            <span className="major-veil__sub" data-curtain-label>
              HOME · INDEX
            </span>
          </div>
          <div className="major-veil__track">
            <div className="major-veil__fill" data-veil-fill>
              <span className="major-veil__pct" data-veil-pct>
                0 %
              </span>
            </div>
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
