import { getDictionary, prefixPath, SITE_META } from "./site";
import type { BrandKey, Lang } from "./types";

export const DOSSIER_SLUGS = [
  "motionlab",
  "eisd-practicum",
  "eisd-hrd",
  "daspro-sql",
  "cci",
  "sre",
  "produktifkuy",
] as const;

export type DossierSlug = (typeof DOSSIER_SLUGS)[number];

export type BookTone =
  | "cobalt"
  | "charcoal"
  | "slate"
  | "ink"
  | "vermilion"
  | "forest"
  | "paper";

export interface DossierChapter {
  id: string;
  num: string;
  title: string;
  period: string;
  status?: "executed" | "learning" | "planned";
  statusLabel?: string;
  body: string;
  routeHref?: string;
  routeLabel?: string;
}

export interface DossierMediaItem {
  id: string;
  title: string;
  caption: string;
  poster: string;
  href: string;
  external?: boolean;
  tag: string;
}

export interface DossierLinkItem {
  label: string;
  meta: string;
  href: string;
  external?: boolean;
}

export interface ExperienceDossierBook {
  id: DossierSlug;
  slug: DossierSlug;
  href: string;
  emblemSrc: string;
  tabAccent: string;
  excerptLines: [string, string, string];
  num: string;
  index: number;
  category: "work" | "org";
  categoryLabel: string;
  spineCode: string;
  tone: BookTone;
  org: string;
  role: string;
  period: string;
  scopeBadge: string;
  tldr: string;
  guardrailNote?: string;
  skills: BrandKey[];
  chapters: DossierChapter[];
  projectMedia: DossierMediaItem[];
  links: DossierLinkItem[];
}

export interface DossierUiLabels {
  portraitEyebrow: string;
  portraitTitle: string;
  portraitHintDesktop: string;
  portraitHintMobile: string;
  portraitWaveBtn: string;
  portraitResetBtn: string;
  shelfEyebrow: string;
  shelfHeading: string;
  shelfSub: string;
  filterAll: string;
  filterWork: string;
  filterOrg: string;
  openBookCta: string;
  prevBook: string;
  nextBook: string;
  dragHint: string;
  tocHeading: string;
  tldrLabel: string;
  guardrailHeading: string;
  artifactsHeading: string;
  linksHeading: string;
  closeReader: string;
  signoffWord: string;
  signoffRole: string;
  quickLedgerSummary: string;
}

export function getDossierUiLabels(lang: Lang): DossierUiLabels {
  if (lang === "id") {
    return {
      portraitEyebrow: "PROFIL :: POTRET PARTIKEL KODE INTERAKTIF",
      portraitTitle: "Rizky Ananda Herly",
      portraitHintDesktop:
        "Gerakkan kursor untuk memiringkan & melukis warna asli · klik potret untuk gelombang warna penuh",
      portraitHintMobile:
        "Ketuk potret untuk memicu gelombang warna asli · gulir ke bawah untuk profil, CV & perangkat kerja",
      portraitWaveBtn: "Gelombang warna",
      portraitResetBtn: "Mode partikel kode",
      shelfEyebrow: "ARSIP FISIK 3D :: 07 VOLUME TERPISAH",
      shelfHeading: "Buku Dossier Kerja & Organisasi",
      shelfSub:
        "Geser rak, gunakan tombol panah, atau klik buku mana pun untuk membuka lembaran dokumentasi per divisi.",
      filterAll: "Semua Volume (07)",
      filterWork: "Kerja & Praktikum (03)",
      filterOrg: "Organisasi & Lab (04)",
      openBookCta: "Buka buku dossier",
      prevBook: "Buku sebelumnya",
      nextBook: "Buku berikutnya",
      dragHint: "Geser / gulir horizontal · klik buku untuk membaca",
      tocHeading: "DAFTAR ISI",
      tldrLabel: "RINGKASAN EKSEKUTIF",
      guardrailHeading: "BATAS RUANG LINGKUP & KEJUJURAN DATA",
      artifactsHeading: "Bukti proyek",
      linksHeading: "TAUTAN & BUKTI PUBLIK",
      closeReader: "Tutup buku (ESC)",
      signoffWord: "Tertanda,",
      signoffRole: "Rizky Ananda Herly · S1 Sistem Informasi, Telkom University",
      quickLedgerSummary: "Indeks Arsip Ringkas (Tampilan Tabel Semua 7 Catatan)",
    };
  }

  return {
    portraitEyebrow: "ABOUT :: INTERACTIVE CODE PARTICLE PORTRAIT",
    portraitTitle: "Rizky Ananda Herly",
    portraitHintDesktop:
      "Move cursor to tilt & brush real portrait color · click anywhere on face for radial color wave",
    portraitHintMobile:
      "Tap portrait to trigger full-color wave · scroll down for verified profile, CV & stack",
    portraitWaveBtn: "Trigger color wave",
    portraitResetBtn: "Code glyph mode",
    shelfEyebrow: "3D ARCHIVAL SHELF :: 07 SEPARATE VOLUMES",
    shelfHeading: "Division & Work Dossier Books",
    shelfSub:
      "Drag the shelf, use arrow keys, or click any 3D volume to open its full chapter record and documentation.",
    filterAll: "All Volumes (07)",
    filterWork: "Work & Practicum (03)",
    filterOrg: "Organizations & Labs (04)",
    openBookCta: "Open dossier book",
    prevBook: "Previous book",
    nextBook: "Next book",
    dragHint: "Drag or use arrows · click volume to open",
    tocHeading: "TABLE OF CONTENTS",
    tldrLabel: "TL;DR",
    guardrailHeading: "SCOPE BOUNDARY & ATTRIBUTION GUARDRAIL",
    artifactsHeading: "Project evidence",
    linksHeading: "PUBLIC PROOF & LINKS",
    closeReader: "Close book (ESC)",
    signoffWord: "Sincerely,",
    signoffRole: "Rizky Ananda Herly · S1 Information Systems, Telkom University",
    quickLedgerSummary: "Compact Archival Index (Flat Table View of All 7 Records)",
  };
}

export function getExperienceDossierBooks(lang: Lang): ExperienceDossierBook[] {
  const dict = getDictionary(lang);
  const L = dict.ledger;
  const isId = lang === "id";

  const motionOrg = L.orgGroups.find((g) => g.id === "motionlab")!;
  const eisdWork = L.workItems.find((w) => w.id === "eisd-practicum")!;
  const eisdHrd = L.orgGroups.find((g) => g.id === "eisd-hrd")!;
  const dasproWork = L.workItems.find((w) => w.id === "daspro-sql")!;
  const cciOrg = L.orgGroups.find((g) => g.id === "cci")!;
  const sreOrg = L.orgGroups.find((g) => g.id === "sre")!;
  const pkWork = L.workItems.find((w) => w.id === "produktifkuy")!;

  const normalizeRoute = (href?: string) => {
    if (!href) return undefined;
    if (href === "#motionlab") return prefixPath(lang, "/motionlab");
    if (href.startsWith("/id/")) return isId ? href : href.replace(/^\/id/, "");
    return prefixPath(lang, href);
  };

  const makeMeta = (
    slug: DossierSlug,
    tabAccent: string,
    lines: [string, string, string]
  ) => ({
    id: slug,
    slug,
    href: prefixPath(lang, `/record/${slug}`),
    emblemSrc: `/media/dossiers/emblems/${slug.startsWith("eisd-") ? "eisd" : slug}.webp`,
    tabAccent,
    excerptLines: lines,
  });

  const books: ExperienceDossierBook[] = [
    {
      ...makeMeta("motionlab", "#4f6bff", [
        motionOrg.hook,
        motionOrg.records[1].detail,
        motionOrg.records[4].detail,
      ]),
      num: "N°01",
      index: 0,
      category: "org",
      categoryLabel: isId ? "Laboratorium & PR" : "Laboratory & PR",
      spineCode: "MOTIONLAB",
      tone: "cobalt",
      org: motionOrg.org,
      role: motionOrg.headlineRole,
      period: motionOrg.periodSummary,
      scopeBadge: isId ? "5 tahap kronologis" : "5 chronological stages",
      tldr: motionOrg.hook,
      guardrailNote: motionOrg.separationNote,
      skills: ["capcut", "remotion", "claude", "figma", "jira", "slack"],
      chapters: motionOrg.records.map((rec, idx) => ({
        id: `motionlab-ch-${idx + 1}`,
        num: `0${idx + 1}`,
        title: rec.title.replace(/^0\d\s*·\s*/, ""),
        period: rec.period,
        status: rec.status,
        statusLabel: rec.statusLabel,
        body: rec.detail,
        routeHref: normalizeRoute(rec.anchorHref),
        routeLabel: rec.anchorLabel,
      })),
      projectMedia: [
        {
          id: "ml-h7",
          title: dict.motionlab.reels[2].title,
          caption: dict.motionlab.reels[2].hook,
          poster: "/media/motionlab/h7-teaser.jpg",
          href: "https://www.instagram.com/reel/DfXPl7PzZF8/",
          external: true,
          tag: "IG REEL · 25.59s",
        },
        {
          id: "ml-harih",
          title: dict.motionlab.reels[3].title,
          caption: dict.motionlab.reels[3].hook,
          poster: "/media/motionlab/hari-h-reel.jpg",
          href: "https://www.instagram.com/reel/DfpL0grTkvI/",
          external: true,
          tag: "IG REEL · 9:16",
        },
        {
          id: "ml-videotron",
          title: dict.motionlab.reels[1].title,
          caption: dict.motionlab.reels[1].hook,
          poster: "/media/motionlab/oprec-videotron.jpg",
          href: prefixPath(lang, "/motionlab"),
          tag: "VIDEOTRON · 35.00s",
        },
        {
          id: "ml-obatin",
          title: "ObatIn · MotionHack 5.0 (1st Place)",
          caption: dict.projects[0].cardLine,
          poster: "/media/work/obatin.jpg",
          href: prefixPath(lang, "/work/obatin"),
          tag: isId ? "JUARA 1 HACKATHON" : "1ST PLACE SPRINT",
        },
      ],
      links: [
        {
          label: isId ? "Panggung Screening PR MotionLab" : "MotionLab PR Screening Stage",
          meta: isId ? "4 karya video & alur Remotion" : "4 reels & Remotion pipeline",
          href: prefixPath(lang, "/motionlab"),
        },
        {
          label: "Instagram Reel · H-7 Open Recruitment Teaser",
          meta: "instagram.com/reel/DfXPl7PzZF8",
          href: "https://www.instagram.com/reel/DfXPl7PzZF8/",
          external: true,
        },
        {
          label: "Instagram Reel · Hari-H Registration Guide",
          meta: "instagram.com/reel/DfpL0grTkvI",
          href: "https://www.instagram.com/reel/DfpL0grTkvI/",
          external: true,
        },
        {
          label: isId ? "Studi Kasus ObatIn (Juara 1)" : "ObatIn Case Study (1st Place)",
          meta: "/work/obatin",
          href: prefixPath(lang, "/work/obatin"),
        },
        {
          label: isId ? "Slide Pitch CareerCode.id" : "CareerCode.id Pitch Deck",
          meta: "/work/careercode",
          href: prefixPath(lang, "/work/careercode"),
        },
      ],
    },
    {
      ...makeMeta("eisd-practicum", "#94a3b8", [
        eisdWork.hook,
        eisdWork.bullets[0],
        eisdWork.bullets[1],
      ]),
      num: "N°02",
      index: 1,
      category: "work",
      categoryLabel: isId ? "Asistensi Praktikum" : "Practicum Teaching",
      spineCode: "EISD · WEB",
      tone: "charcoal",
      org: eisdWork.org,
      role: eisdWork.role,
      period: eisdWork.period,
      scopeBadge: eisdWork.scopeBadge,
      tldr: eisdWork.hook,
      skills: eisdWork.skills,
      chapters: [
        {
          id: "eisd-web-ch-1",
          num: "01",
          title: isId
            ? "Pendampingan Sesi Praktikum & Evaluasi Kode"
            : "Practicum Mentoring & Code Review Sessions",
          period: eisdWork.period,
          status: "executed",
          statusLabel: isId ? "Aktif berjalan" : "Active appointment",
          body: eisdWork.bullets[0],
        },
        {
          id: "eisd-web-ch-2",
          num: "02",
          title: isId
            ? "Penyusunan Modul Git, Kolaborasi Tim & Middleware"
            : "Git Branching, Collaboration & HTTP Middleware Curriculum",
          period: eisdWork.period,
          status: "executed",
          statusLabel: isId ? "Modul tersusun" : "Authored modules",
          body: eisdWork.bullets[1],
        },
      ],
      projectMedia: [
        {
          id: "eisd-laravel-ref",
          title: isId
            ? "Arsitektur Laravel & Middleware RBAC (Referensi Praktik)"
            : "Laravel & RBAC Middleware Architecture (Applied Reference)",
          caption: dict.projects[1].cardLine,
          poster: "/media/work/warehouse-track.jpg",
          href: prefixPath(lang, "/work/warehouse-track"),
          tag: "LARAVEL · RBAC",
        },
      ],
      links: [
        {
          label: "GitHub · herkkyy",
          meta: "github.com/herkkyy",
          href: SITE_META.github,
          external: true,
        },
        {
          label: isId
            ? "Studi Kasus Warehouse Management System"
            : "Warehouse Management System Case Study",
          meta: "Laravel · RBAC · 15-table MySQL",
          href: prefixPath(lang, "/work/warehouse-track"),
        },
      ],
    },
    {
      ...makeMeta("eisd-hrd", "#64748b", [
        eisdHrd.hook,
        eisdHrd.records[0].detail,
        eisdHrd.records[1].detail,
      ]),
      num: "N°03",
      index: 2,
      category: "org",
      categoryLabel: isId ? "Divisi Laboratorium" : "Laboratory Division",
      spineCode: "EISD · HRD",
      tone: "slate",
      org: eisdHrd.org,
      role: eisdHrd.headlineRole,
      period: eisdHrd.periodSummary,
      scopeBadge: isId ? "Terlaksana vs Rencana dipisah" : "Executed vs Planned separated",
      tldr: eisdHrd.hook,
      guardrailNote: eisdHrd.separationNote,
      skills: ["jira", "slack"],
      chapters: eisdHrd.records.map((rec, idx) => ({
        id: `eisd-hrd-ch-${idx + 1}`,
        num: `0${idx + 1}`,
        title: rec.title,
        period: rec.period,
        status: rec.status,
        statusLabel: rec.statusLabel,
        body: rec.detail,
      })),
      projectMedia: [],
      links: [
        {
          label: "LinkedIn · Rizky Ananda Herly",
          meta: "linkedin.com/in/rizkyanandaherly",
          href: SITE_META.linkedin,
          external: true,
        },
      ],
    },
    {
      ...makeMeta("daspro-sql", "#3b82f6", [
        dasproWork.hook,
        dasproWork.bullets[0],
        dasproWork.bullets[1],
      ]),
      num: "N°04",
      index: 3,
      category: "work",
      categoryLabel: isId ? "Asistensi Basis Data" : "Database Teaching",
      spineCode: "DASPRO · SQL",
      tone: "ink",
      org: dasproWork.org,
      role: dasproWork.role,
      period: dasproWork.period,
      scopeBadge: dasproWork.scopeBadge,
      tldr: dasproWork.hook,
      skills: dasproWork.skills,
      chapters: [
        {
          id: "daspro-ch-1",
          num: "01",
          title: isId
            ? "Pengajaran SQL Lintas 4 Kelas (Termasuk 1 Kelas Internasional)"
            : "Relational SQL Instruction Across 4 Classes (Incl. 1 International Class)",
          period: dasproWork.period,
          status: "executed",
          statusLabel: isId ? "4 kelas tuntas" : "4 classes delivered",
          body: dasproWork.bullets[0],
        },
        {
          id: "daspro-ch-2",
          num: "02",
          title: isId
            ? "DDL/DML, Multi-Table Join, Subquery, Stored Procedure & Trigger"
            : "DDL/DML, Multi-Table Joins, Subqueries, Stored Procedures & Triggers",
          period: dasproWork.period,
          status: "executed",
          statusLabel: isId ? "Evaluasi mingguan" : "Weekly lab grading",
          body: dasproWork.bullets[1],
        },
      ],
      projectMedia: [
        {
          id: "daspro-erd-ref",
          title: isId
            ? "Diagram Skema Relasional 15 Tabel (Aplikasi Desain Basis Data)"
            : "15-Table Relational Schema Diagram (Applied Database Design)",
          caption: dict.caseLabels.erdTitle,
          poster: "/media/work/warehouse-track.jpg",
          href: prefixPath(lang, "/work/warehouse-track"),
          tag: "MYSQL · ERD",
        },
      ],
      links: [
        {
          label: isId
            ? "Inspeksi ERD Interaktif 15 Tabel (WMS)"
            : "Inspect Interactive 15-Table ERD (WMS)",
          meta: "/work/warehouse-track",
          href: prefixPath(lang, "/work/warehouse-track"),
        },
      ],
    },
    {
      ...makeMeta("cci", "#ff5b2e", [
        cciOrg.hook,
        cciOrg.records[0].detail,
        "Laravel 12 · MySQL · REST API · Yayasan Pelita Bahagia",
      ]),
      num: "N°05",
      index: 4,
      category: "org",
      categoryLabel: isId ? "Riset & Backend" : "R&D Engineering",
      spineCode: "CCI · R&D",
      tone: "vermilion",
      org: cciOrg.org,
      role: cciOrg.headlineRole,
      period: cciOrg.periodSummary,
      scopeBadge: isId ? "Mitra Eksternal · Backend" : "External Partner · Backend",
      tldr: cciOrg.hook,
      skills: ["laravel", "php", "mysql", "livewire", "git", "github"],
      chapters: cciOrg.records.map((rec, idx) => ({
        id: `cci-ch-${idx + 1}`,
        num: `0${idx + 1}`,
        title: rec.title,
        period: rec.period,
        status: rec.status,
        statusLabel: rec.statusLabel,
        body: rec.detail,
        routeHref: normalizeRoute(rec.anchorHref),
        routeLabel: rec.anchorLabel,
      })),
      projectMedia: [
        {
          id: "cci-pelita",
          title: "CMS Pelita Bahagia · Yayasan Pelita Bahagia Anak Nusantara",
          caption: dict.projects[2].cardLine,
          poster: "/media/work/pelita-bahagia.jpg",
          href: prefixPath(lang, "/work/pelita-bahagia"),
          tag: "LARAVEL 12 · CMS",
        },
      ],
      links: [
        {
          label: isId
            ? "Studi Kasus Lengkap CMS Pelita Bahagia"
            : "CMS Pelita Bahagia Full Case Study",
          meta: "/work/pelita-bahagia",
          href: prefixPath(lang, "/work/pelita-bahagia"),
        },
        {
          label: "GitHub · Website Yayasan Pelita Bahagia Anak Nusantara",
          meta: "Public repository",
          href: "https://github.com/herkkyy/Website-Yayasan-Pelita-Bahagia-Anak-Nusantara",
          external: true,
        },
      ],
    },
    {
      ...makeMeta("sre", "#34d399", [
        sreOrg.hook,
        sreOrg.records[0].detail,
        sreOrg.records[1].detail,
      ]),
      num: "N°06",
      index: 5,
      category: "org",
      categoryLabel: isId ? "Organisasi Mahasiswa" : "Student Organization",
      spineCode: "SRE · TEL-U",
      tone: "forest",
      org: sreOrg.org,
      role: sreOrg.headlineRole,
      period: sreOrg.periodSummary,
      scopeBadge: isId ? "Terverifikasi TAK · 3 peran" : "TAK-verified · 3 appointments",
      tldr: sreOrg.hook,
      guardrailNote: sreOrg.separationNote,
      skills: ["slack"],
      chapters: sreOrg.records.map((rec, idx) => ({
        id: `sre-ch-${idx + 1}`,
        num: `0${idx + 1}`,
        title: rec.title,
        period: rec.period,
        status: rec.status,
        statusLabel: rec.statusLabel,
        body: rec.detail,
      })),
      projectMedia: [],
      links: [
        {
          label: "LinkedIn · Rizky Ananda Herly",
          meta: isId ? "Verifikasi riwayat organisasi" : "Organization record verification",
          href: SITE_META.linkedin,
          external: true,
        },
      ],
    },
    {
      ...makeMeta("produktifkuy", "#8a7e68", [
        pkWork.hook,
        pkWork.bullets[0],
        pkWork.bullets[1],
      ]),
      num: "N°07",
      index: 6,
      category: "work",
      categoryLabel: isId ? "Magang Operasional" : "Program Management",
      spineCode: "PRODUKTIFKUY",
      tone: "paper",
      org: pkWork.org,
      role: pkWork.role,
      period: pkWork.period,
      scopeBadge: pkWork.scopeBadge,
      tldr: pkWork.hook,
      guardrailNote: pkWork.guardrailNote,
      skills: pkWork.skills,
      chapters: [
        {
          id: "pk-ch-1",
          num: "01",
          title: isId
            ? "Perencanaan Program, Jadwal Eksekusi & Laporan Pertanggungjawaban (LPJ)"
            : "Program Planning, Execution Timelines & Accountability Reports (LPJ)",
          period: pkWork.period,
          status: "executed",
          statusLabel: isId ? "Terlaksana" : "Executed",
          body: pkWork.bullets[0],
        },
        {
          id: "pk-ch-2",
          num: "02",
          title: isId
            ? "Koordinasi 3+ Webinar & Lokakarya Bulanan (100+ Peserta Aktif/Siklus)"
            : "Cross-Team Delivery of 3+ Monthly Webinars (100+ Active Participants/Cycle)",
          period: pkWork.period,
          status: "executed",
          statusLabel: "3+/mo · 100+/cycle",
          body: pkWork.bullets[1],
        },
        {
          id: "pk-ch-3",
          num: "03",
          title: isId
            ? "Sintesis Evaluasi Peserta Menjadi Perbaikan Siklus Berikutnya"
            : "Post-Program Feedback Synthesis & Cycle Optimization",
          period: pkWork.period,
          status: "executed",
          statusLabel: isId ? "Iterasi siklus" : "Operational loop",
          body: pkWork.bullets[2],
        },
      ],
      projectMedia: [],
      links: [
        {
          label: "Curriculum Vitae (PDF)",
          meta: isId ? "Ringkasan masa magang Jul-Des 2025" : "Jul-Dec 2025 internship summary",
          href: SITE_META.cvUrl,
          external: true,
        },
      ],
    },
  ];

  return books;
}

export function getDossierBySlug(
  lang: Lang,
  slug: string
): ExperienceDossierBook | undefined {
  return getExperienceDossierBooks(lang).find((b) => b.slug === slug);
}
