import type { Metadata } from "next";
import { displayFont, monoFont, posterFont, socialFont } from "./fonts";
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

const bootFlags = `(function(){
  var d=document.documentElement, path=location.pathname, theme='dark', seen=false;
  d.classList.add('js');
  try {
    var saved=localStorage.getItem('rh-theme');
    if(saved==='light'||saved==='dark')theme=saved;
    seen=sessionStorage.getItem('rh:veil-seen')==='1';
  } catch(e){}
  d.dataset.theme=theme;
  if(path==='/id'||path.indexOf('/id/')===0)d.lang='id';
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  d.classList.add('motion');
  var entry=performance.getEntriesByType('navigation')[0];
  if(location.hash || (entry && entry.type==='back_forward') || (seen && (!entry || entry.type!=='reload')))return;
  d.dataset.bootLock=path==='/'||path==='/id'?'home':'route';
  if(d.dataset.bootLock==='home'){
    var holdTop=function(){
      if(d.dataset.bootLock==='home' && !location.hash && scrollY)scrollTo(0,0);
    };
    addEventListener('scroll',holdTop,{passive:true});
    addEventListener('rh:unlock',function(){removeEventListener('scroll',holdTop)},{once:true});
  }
  setTimeout(function(){
    if(d.classList.contains('is-booted'))return;
    delete d.dataset.bootLock;
    dispatchEvent(new Event('rh:unlock'));
    d.classList.remove('motion');
    d.classList.add('is-loaded','is-veil-done');
    var veil=document.getElementById('veil');
    if(veil)veil.hidden=true;
  },22000);
})();`;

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
      className={`${displayFont.variable} ${monoFont.variable} ${socialFont.variable} ${posterFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <style>{`html[data-boot-lock]{overflow:hidden;overscroll-behavior:none;touch-action:pinch-zoom}`}</style>
        <script dangerouslySetInnerHTML={{ __html: bootFlags }} />
      </head>
      <body>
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
