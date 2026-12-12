import type { Lang, SiteDictionary } from "./types";

export const SITE_META = {
  url: "https://rizkyherly.vercel.app",
  name: "Rizky Ananda Herly",
  wordmark: "HERKY.",
  fullWordmark: "RIZKY HERLY",
  handle: "herky.",
  email: "rizkyherly14@gmail.com",
  github: "https://github.com/herkkyy",
  linkedin: "https://www.linkedin.com/in/rizkyanandaherly/",
  instagram: "https://www.instagram.com/rizkyanly/",
  cvUrl: "/cv-rizky-ananda-herly.pdf",
  portrait: "/media/about/rizky-herly.jpg",
} as const;

const EN: SiteDictionary = {
  lang: "en",
  htmlLang: "en",
  localeSwitchLabel: "ID",
  localeSwitchHref: "/id",
  meta: {
    title: "Rizky Ananda Herly | Information Systems & Backend",
    description:
      "Portfolio of Rizky Ananda Herly (Herky) at Telkom University: Laravel backend, MySQL schemas, digital business, and programmatic motion.",
    workTitle: "Selected Work :: Press Wheel",
    workDescription:
      "Shipped team systems (ObatIn, Warehouse Track, CMS Pelita Bahagia) and the CareerCode.id business pitch by Rizky Ananda Herly.",
    pitchTitle: "CareerCode.id :: Slide-by-Slide Pitch",
    pitchDescription:
      "MotionLab Digital Business Internship 15-minute pitch assignment: BPS gap analysis, Hybrid Feedback Engine, GTM, and unit economics.",
    motionlabTitle: "MotionLab PR Stage",
    motionlabDescription:
      "Public relations campaigns, campus videotron graphics, and Remotion programmatic videos produced at Mobile Innovation Laboratory.",
    recordTitle: "Experience & Lab Record",
    recordDescription:
      "Verified SQL and web practicum teaching, program operations, and student laboratory appointments at Telkom University.",
    aboutTitle: "About :: The Front Office",
    aboutDescription:
      "Academic profile, technical stack, and verified scope standards of Rizky Ananda Herly at Telkom University, Bandung.",
  },
  hud: {
    city: "BDG",
    status: "STATUS::OPEN_TO_WORK",
    affiliation: "TEL-U · INFORMATION SYSTEMS",
  },
  nav: {
    home: "Home",
    work: "Work",
    pitch: "CareerCode",
    motionlab: "MotionLab",
    ledger: "Record",
    about: "About",
    menu: "Menu",
    close: "Close",
    cmdk: "Jump",
    skip: "Skip to content",
    themeLight: "Light paper",
    themeDark: "Dark charcoal",
  },
  hero: {
    fullName: "Rizky Ananda Herly",
    roleLine: "Backend, database design & digital business",
    universityLine: "Information Systems · Telkom University",
    statement: "Systems, schemas, and product cases built to stay",
    accentPhrase: "accountable.",
    primaryCta: "Open press wheel",
    secondaryCta: "Quick jump",
    scrollHint: "Scroll",
    ghostSayType: "Mona Sans · bold",
    ghostSayColor: "#2541ff accent",
    ghostSayDone: "Ready. Drag any frame corner",
    ghostSayDrag: "Snapping back to grid",
  },
  decide: {
    eyebrow: "How I think",
    stepWord: "Decision",
    rawLabel: "Raw draft",
    boardName: "Manifesto",
    textLead: "A reliable system is a hundred small schema and scope decisions made",
    textKey: "deliberately",
    stages: [
      { label: "Scale", field: "size", say: "Make the thesis unmistakable." },
      { label: "Weight", field: "weight", say: "Anchor the hierarchy." },
      { label: "Rhythm", field: "spacing", say: "Tighter tracking breathes cleaner." },
      { label: "Contrast", field: "colour", say: "One deliberate accent." },
      { label: "Proof", field: "detail", say: "Scope verified. Ship it." },
    ],
    fields: {
      font: "Typeface",
      size: "Size",
      weight: "Weight",
      tracking: "Tracking",
      leading: "Leading",
      accent: "Accent",
      underline: "Proof mark",
      off: "Off",
    },
  },
  split: {
    wordA: "Systems",
    wordB: "Business",
    heading: "Two lenses.\nOne build standard.",
    lede: "One eye maps foreign keys, RBAC gates, and stock logs. The other tests whether unit economics survive real costs.",
  },
  outro: {
    marquee: "Let's build clean systems",
    ctaTop: "About &",
    ctaBottom: "contact",
  },
  workView: {
    wheelLabel: "Wheel",
    gridLabel: "Grid",
    listLabel: "List",
    openCase: "View case study",
    openPitch: "Inspect slide deck",
    allWorkCta: "Open Twin-Wheel catalog (/work)",
    wheelHint: "Scroll, drag, or use arrow keys",
  },
  principlesHeading: "Working principles",
  principlesMeta: "Three rules tied to verified work",
  principles: [
    {
      num: "01",
      title: "Validate before building",
      summary: "Size market pain and unit economics before engineering hours.",
      proofLabel: "See CareerCode pitch",
      href: "/work/careercode",
    },
    {
      num: "02",
      title: "Architect for data integrity",
      summary: "Isolate permissions and audit logs so stock never drifts.",
      proofLabel: "Open Warehouse Track",
      href: "/work/warehouse-track",
    },
    {
      num: "03",
      title: "Communicate through motion",
      summary: "Pair backend clarity with campaign and programmatic React video.",
      proofLabel: "Open MotionLab stage",
      href: "/motionlab",
    },
  ],
  workHeading: "Selected work.",
  workMeta: "What we shipped & pitched",
  workColumns: {
    index: "No.",
    project: "System",
    role: "Verified role",
    stack: "Tags",
    action: "Open",
  },
  projects: [
    {
      index: "01",
      slug: "obatin",
      title: "ObatIn",
      subtitle: "Family Medication Coordinator",
      period: "MotionHack 5.0 · Apr 14 to 17, 2026",
      yearShort: "2026",
      contextTag: "1st Place Winner · MotionHack 5.0",
      badge: "1st Place",
      role: "Digital Business",
      cardTags: ["DIGITAL BUSINESS", "1ST PLACE"],
      cardLine: "Offline-first family medication MVP scoped and pitched in 4 days.",
      emblemBrand: "flutter",
      teamBoundary:
        "4-person sprint team: 2 UI/UX Designers, 1 Flutter Mobile Programmer, 1 Digital Business (Rizky).",
      hook: "1st Place at MotionHack 5.0. Offline-first family medication MVP scoped and pitched in 4 days.",
      summary:
        "A mobile medication coordinator designed for multi-generational households managing chronic prescriptions on one shared or offline device.",
      poster: "/media/work/obatin.jpg",
      video: "/media/work/obatin.mp4",
      videoDuration: "19.50s",
      mediaLabel: "Prototype UI preview · 19.50s",
      mediaDisclaimer:
        "The 84% Daily Adherence figure visible in the preview video is strictly a prototype UI visualization, not live user telemetry.",
      stack: [
        { key: "flutter", name: "Flutter (team MVP)" },
        { key: "dart", name: "Dart" },
        { key: "figma", name: "PRD & Pitch Deck" },
      ],
      myScope: [
        "Authored the Product Requirements Document (PRD), value proposition, and product positioning.",
        "Defined MVP feature prioritization and cut non-essential scope to fit a 4-day build window.",
        "Built the market and competitor analysis, freemium business model, and financial projections.",
        "Coordinated cross-team sprint checkpoints and led the final competition pitch deck.",
      ],
      teamScope: [
        "UI/UX research flows, mobile visual system, and interactive Figma screens (2 UI/UX Designers).",
        "Offline-first Flutter mobile implementation, local storage models, and schedule notifications (1 Mobile Programmer).",
      ],
      chapters: {
        problem: {
          heading: "01. Problem & household constraint",
          body: [
            "Caregivers managing daily blood-pressure, diabetes, and supplement schedules for parents often juggle paper notes and chat reminders. Missed doses happen quietly when family members share caregiving duties.",
            "Existing global pill trackers assume every elderly patient owns a personal cloud-connected phone. Our sprint targeted Indonesian families coordinating care from a single shared Android device, offline first.",
          ],
          highlights: [
            { label: "Sprint window", value: "4 days (Apr 14 to 17)" },
            { label: "Result", value: "1st Place · MotionHack 5.0" },
            { label: "Architecture", value: "Offline-first Flutter MVP" },
          ],
        },
        architecture: {
          heading: "02. Product scope & business model",
          body: [
            "To ship a working build within 96 hours, I locked the MVP around four core screens: profile switcher, dose schedule, quick intake log, and low-tablet stock alerts. Cloud sync and telemedicine were deferred to post-MVP phases.",
            "The monetization model pairs a free core tracker for single-caregiver households with a low-cost family coordination tier covering multi-caregiver alerts and printable doctor adherence summaries.",
          ],
        },
        craft: {
          heading: "03. Sprint sync & prototype honesty",
          body: [
            "Throughout the 4-day hackathon, I kept PRD acceptance criteria synchronized between design frames and Dart models so no screen was designed that the programmer could not wire in time.",
          ],
          callout:
            "Verification note: ObatIn_Final_1080p.mp4 (19.50s) showcases the hackathon prototype flow. Any adherence percentage shown on screen (including 84% Daily Adherence) represents prototype UI sample state, not clinical production data.",
        },
        outcome: {
          heading: "04. Outcome & verified proof",
          body: [
            "ObatIn won 1st Place at MotionHack 5.0 hosted by Mobile Innovation Laboratory (MotionLab), evaluated on problem clarity, MVP feasibility, business viability, and live pitch execution.",
          ],
        },
      },
      links: [
        {
          label: "MotionLab project record",
          href: "https://motionlaboratory.com/project/detailProject/10/",
          kind: "live",
        },
        {
          label: "GitHub repository (TIM-TIGA)",
          href: "https://github.com/Motion-Hack-5-0/TIM-TIGA",
          kind: "repo",
        },
      ],
    },
    {
      index: "02",
      slug: "warehouse-track",
      title: "Warehouse Track",
      subtitle: "Coffee Export Warehouse Management System",
      period: "Academic MPSI · Apr to Jun 2026",
      yearShort: "2026",
      contextTag: "13-Module Laravel 11 & MySQL System",
      role: "Backend Developer & Database Designer",
      cardTags: ["BACKEND & DB", "15 TABLES"],
      cardLine: "Coffee export warehouse traceability across inbound, QC, and RBAC.",
      emblemBrand: "mysql",
      teamBoundary:
        "4-person academic team: PM/Analyst/UIUX, Backend & DB Designer (Rizky), UIUX/Tester, and UIUX/Tester/DB.",
      hook: "13-module Laravel 11 & MySQL traceability system for coffee export warehouses, isolated around RBAC and stock accuracy.",
      summary:
        "A web-based warehouse monitoring system replacing paper pallet sheets with structured inbound logging, rack capacity tracking, QC inspection, quarantine handling, and stock opname reconciliation.",
      poster: "/media/work/warehouse-track.jpg",
      video: "/media/work/warehouse-track.mp4",
      videoDuration: "22.50s",
      mediaLabel: "Animated showcase preview · 22.50s",
      mediaDisclaimer:
        "This video is an animated showcase preview of the system workflow, paired below with the anonymized relational schema rebuilt directly from the public Laravel migrations.",
      stack: [
        { key: "laravel", name: "Laravel 11" },
        { key: "php", name: "PHP / Blade" },
        { key: "mysql", name: "MySQL" },
        { key: "git", name: "Git" },
      ],
      myScope: [
        "Designed the relational MySQL schema and Laravel migrations governing products, warehouses, zones/racks, vendors, and audit trails.",
        "Implemented backend logic for inbound receiving, rack storage capacity allocation, QC inspection parameters, and reject/quarantine routing.",
        "Built stock opname reconciliation and stock adjustment logging to preserve cross-process inventory consistency.",
        "Configured Role-Based Access Control (RBAC) isolating permissions across Warehouse Staff, Warehouse Manager, and Requester.",
      ],
      teamScope: [
        "Project management, requirement analysis, and interface design across the 13-module application scope.",
        "Blade UI implementation, usability validation, and functional QA testing across role dashboards.",
      ],
      chapters: {
        problem: {
          heading: "01. Operational bottleneck in export warehouses",
          body: [
            "Mid-scale coffee export facilities frequently rely on paper tally sheets to record inbound green-bean lots, pallet rack positions, and moisture quality checks. Searching for pallet slots wastes floor time, and misplaced QC sheets delay shipment sign-off.",
            "Enterprise suites like Odoo introduce heavy licensing and configuration overhead for single-commodity warehouses. We scoped a focused web system tailored to internal warehouse traceability.",
          ],
          highlights: [
            { label: "Application scope", value: "13 functional modules" },
            { label: "Access roles", value: "Staff · Manager · Requester" },
            { label: "Core stack", value: "Laravel 11 · Blade · MySQL" },
          ],
        },
        architecture: {
          heading: "02. Relational schema & isolated backend scope",
          body: [
            "My work focused on making stock numbers trustworthy across every state transition. Every inbound batch links to vendor records, passes parameterized QC checks, routes failed lots to quarantine or reject logs, and updates rack capacity atomically.",
            "Explore the 15-table schema below, reconstructed directly from the public migration files in herkkyy/Warehouse-Management-System.",
          ],
          hasWmsErd: true,
        },
        craft: {
          heading: "03. Role isolation & auditability",
          body: [
            "Warehouse Staff receive fast-action forms for inbound intake, rack placement, and QC entry. Warehouse Managers oversee capacity alerts, QC pass rates, and approval gates, while Requesters initiate and track outbound fulfillment.",
            "Every create, update, and stock adjustment writes a JSON snapshot of old and new values into activity_logs so discrepancies during stock opname can be traced to the exact transaction.",
          ],
          callout:
            "Media note: WarehouseTrack_Preview_1080p.mp4 is presented strictly as an Animated Showcase Preview. Internal academic manuscripts remain private; public verification lives in the GitHub repository.",
        },
        outcome: {
          heading: "04. Outcome & repository",
          body: [
            "Delivered end to end across a 6-phase SDLC with full migration history, role-isolated controllers, and stock reconciliation workflows.",
          ],
        },
      },
      links: [
        {
          label: "GitHub repository (Laravel 11 source)",
          href: "https://github.com/herkkyy/Warehouse-Management-System",
          kind: "repo",
        },
      ],
    },
    {
      index: "03",
      slug: "pelita-bahagia",
      title: "CMS Pelita Bahagia",
      subtitle: "Foundation Website, Admin CMS & REST API",
      period: "CCI R&D · Sep to Nov 2026 (~1 mo active)",
      yearShort: "2026",
      contextTag: "Laravel 12 · Livewire 3 · Backend Role",
      role: "Backend Developer (not full-stack)",
      cardTags: ["BACKEND DEV", "LARAVEL 12"],
      cardLine: "Admin CMS modules, REST API, and Midtrans Snap prototype for a foundation.",
      emblemBrand: "laravel",
      teamBoundary:
        "3-role CCI R&D partner team: separate Frontend Developer, Full-stack Developer, and Backend Developer (Rizky).",
      hook: "Backend architecture, admin CMS modules, REST API, and a Midtrans Snap payment prototype for Yayasan Pelita Bahagia Anak Nusantara.",
      summary:
        "A Laravel 12 content and program management platform built via CCI R&D for Yayasan Pelita Bahagia Anak Nusantara to publish foundation programs, activities, galleries, and donation information.",
      poster: "/media/work/pelita-bahagia.jpg",
      video: "/media/work/pelita-bahagia.mp4",
      videoDuration: "22.00s",
      mediaLabel: "Team showcase preview · 22.00s",
      mediaDisclaimer:
        "Video shows the combined team build; my personal contribution is strictly Backend Developer (never full-stack). Midtrans Snap was built as a prototype only.",
      stack: [
        { key: "php", name: "PHP 8.2+" },
        { key: "laravel", name: "Laravel 12" },
        { key: "livewire", name: "Livewire 3 & Volt" },
        { key: "tailwind", name: "Tailwind CSS" },
        { key: "vite", name: "Vite" },
        { key: "midtrans", name: "Midtrans SDK (prototype)" },
      ],
      myScope: [
        "Implemented backend domain logic, database migrations, and REST API endpoints for programs, scheduled activities, gallery items, impact metrics, and site settings.",
        "Built a working Midtrans Snap payment gateway integration prototype with the Midtrans PHP SDK for online donation checkout.",
        "Aligned backend data contracts and content status workflows with the separate Frontend and Full-stack teammates.",
      ],
      teamScope: [
        "Public website visual interface, responsive Blade/Livewire layouts, and interaction polish (Frontend & Full-stack teammates).",
        "Cross-cutting full-stack wiring and deployment integration in the shared canonical repository.",
      ],
      chapters: {
        problem: {
          heading: "01. Foundation publishing need",
          body: [
            "Yayasan Pelita Bahagia Anak Nusantara needed a maintainable way for non-technical administrators to publish social programs, date-ranged field activities, impact counters, and donation channels without editing static code.",
          ],
          highlights: [
            { label: "Partner", value: "Yayasan Pelita Bahagia via CCI R&D" },
            { label: "My role", value: "Backend Developer (strictly)" },
            { label: "Core stack", value: "PHP 8.2+ · Laravel 12 · Livewire 3" },
          ],
        },
        architecture: {
          heading: "02. Backend modules & Midtrans prototype decision",
          body: [
            "On the backend, content entities were structured around simplified publishing statuses, date-range activity schedules, donation packages, and configurable site settings exposed to both the admin panel and REST endpoints.",
            "I also built a Midtrans Snap integration prototype using the official Midtrans PHP SDK to test automated donation settlement. After reviewing tax obligations and per-transaction gateway fees, the foundation decided not to adopt a payment gateway in production.",
          ],
        },
        craft: {
          heading: "03. Scope clarity & team handover",
          body: [
            "Keeping backend validation rules and simplified status enums clean allowed the separate Frontend and Full-stack developers to iterate on the public pages without breaking admin CMS forms.",
          ],
          callout:
            "Boundary note: PelitaBahagia_CMS_1080p.mp4 (22.00s) is a team showcase preview. Midtrans Snap remained a prototype by client financial decision and is never claimed as a live production gateway.",
        },
        outcome: {
          heading: "04. Outcome & canonical repository",
          body: [
            "Delivered through Central Computer Improvement (CCI) R&D during an active one-month development window within the Sep to Nov 2026 engagement.",
          ],
        },
      },
      links: [
        {
          label: "Canonical public repo (CMS-PelitaBahagia)",
          href: "https://github.com/zoeeyy21/CMS-PelitaBahagia",
          kind: "repo",
        },
      ],
    },
  ],
  processHeading: "The path.",
  processSub: "From problem sizing to verified delivery",
  processStages: [
    {
      num: "01",
      title: "Size the real bottleneck",
      detail: "Separate must-have MVP workflows from costly extras.",
      artifact: "PRD · unit economics",
    },
    {
      num: "02",
      title: "Model relational truth",
      detail: "Lock normalized schemas, foreign keys, and role gates first.",
      artifact: "ERD · migrations · RBAC",
    },
    {
      num: "03",
      title: "Cut interface friction",
      detail: "Clear status enums so operators act without guessing.",
      artifact: "Task flows · API contracts",
    },
    {
      num: "04",
      title: "Build modularly",
      detail: "Clean controllers, audit logs, and structured Git branches.",
      artifact: "Laravel · SQL · Git",
    },
    {
      num: "05",
      title: "State boundaries honestly",
      detail: "Label prototypes clearly and pitch with sharp motion.",
      artifact: "QA · pitch deck · Remotion",
    },
  ],
  pitch: {
    id: "careercode",
    title: "CareerCode.id",
    badge: "Concept & pitch assignment · not a built app",
    yearShort: "2026",
    cardTags: ["CONCEPT PITCH", "MOTIONLAB"],
    cardLine: "15-minute business case & unit economics for a technical-screening simulator.",
    openPitchLabel: "Inspect slide-by-slide deck",
    period: "Feb 13 to 23, 2026",
    format: "MotionLab Digital Business Internship · 15-min pitch (7m deck + 8m Q&A)",
    hook: "A proposed technical-screening simulator tackling live-coding anxiety among Indonesian university graduates through Hybrid Code Evaluation.",
    summary:
      "Developed as the major individual pitch assignment for the MotionLab Digital Business Internship. Grounded in BPS university unemployment data (5.18%), CareerCode.id proposes job-description-curated debugging, query optimization, and refactoring drills powered by cheap Static Code Analysis first and on-demand AI explanations second.",
    disclaimer:
      "Strictly a product planning and business pitch assignment (concept, GTM, and financial model). Not a coded or launched platform.",
    stats: [
      {
        value: "5.18%",
        label: "BPS graduate unemployment",
        note: "Open unemployment rate (TPT) among university graduates cited as the readiness gap baseline.",
      },
      {
        value: "Rp 49k",
        label: "Monthly B2C pass",
        note: "Student-accessible subscription unlocking timed screening drills and on-demand AI feedback.",
      },
      {
        value: "~100",
        label: "Paid users to break even",
        note: "5% beachhead target from a ~2,000-student pilot campus covers server and API costs.",
      },
      {
        value: "+Rp 2.9M",
        label: "Projected monthly surplus",
        note: "Rp 4.9M/mo revenue at 100 paid users against ~Rp 2.0M/mo server, AI API, and ops cost.",
      },
    ],
    pillars: [
      {
        title: "Contextual Engineering drills",
        detail:
          "Tasks curated from Indonesian tech job descriptions: debugging, SQL query optimization, and refactoring under timer pressure.",
      },
      {
        title: "Hybrid Feedback Engine",
        detail:
          "Layer 1 runs instant, low-cost Static Code Analysis; Layer 2 triggers AI logic explanations only on demand to protect gross margin.",
      },
      {
        title: "Community-Led B2C to Campus B2B",
        detail:
          "Starts with final-year student cohorts (0 to 3 months), scales via referrals (4 to 12 months), then expands into campus bulk licenses and corporate pre-screening.",
      },
    ],
    slides: [
      {
        src: "/media/careercode/cover.jpg",
        title: "Slide 01 · Problem & Contextual Engineering",
        caption: "Opening thesis from the 15-minute MotionLab Digital Business Internship pitch.",
        width: 1280,
        height: 720,
        pillarTitle: "Why graduates freeze in technical screening",
        pillarDetail:
          "Anchored on BPS 5.18% graduate unemployment data: CareerCode replaces abstract algorithm puzzles with practical debugging, SQL optimization, and refactoring drills modeled on local job descriptions.",
        statIndices: [0, 1],
      },
      {
        src: "/media/careercode/business-model.jpg",
        title: "Slide 02 · Hybrid Engine & B2C/B2B Model",
        caption: "Freemium static analysis, Rp 49,000/mo student pass, and campus B2B expansion.",
        width: 1280,
        height: 720,
        pillarTitle: "Protecting margin with a 2-layer engine",
        pillarDetail:
          "Running Static Code Analysis first keeps per-attempt compute near zero; on-demand AI logic coaching only fires when requested, making a Rp 49,000/mo student tier viable before expanding to campus licenses.",
        statIndices: [1, 2],
      },
      {
        src: "/media/careercode/financial-projection.jpg",
        title: "Slide 03 · Unit Economics & Break-Even Floor",
        caption: "Projected Rp 4.9M monthly revenue vs Rp 2.0M monthly operating cost at 100 paid users.",
        width: 1280,
        height: 720,
        pillarTitle: "100 paid users cover full operating cost",
        pillarDetail:
          "Capturing 5% of a 2,000-student IT cohort (~100 subscribers) yields Rp 4.9M/mo against ~Rp 2.0M/mo infrastructure and API spend, generating a projected +Rp 2.9M/mo operational surplus.",
        statIndices: [2, 3],
      },
    ],
    deckCaption: "Interactive deck · use Prev/Next or arrow keys to inspect each slide",
  },
  motionlab: {
    heading: "MotionLab PR Stage",
    roleLine: "Public Relations Staff · Mobile Innovation Laboratory (Nov 2026 to present)",
    scopeSummary:
      "Verified scope: Public Relations, Social Media Management, Content Production, Promotional Campaigns, and Media Partnerships.",
    posterRuleNote:
      "Highlight a card to run its preview · click or tap for full-audio screening room",
    toolsHeading: "Production workflow & accurate tool roles",
    tools: [
      {
        key: "capcut",
        name: "CapCut",
        classification: "Video editing & social campaign production",
        detail: "Timeline assembly, pacing, captions, and multi-format social campaign cuts.",
      },
      {
        key: "remotion",
        name: "Remotion",
        classification: "Programmatic video framework (React)",
        detail: "Frame-accurate React compositions rendered into crisp 1080p motion assets.",
      },
      {
        key: "claude",
        name: "Claude Code",
        classification: "AI-assisted coding workflow for Remotion",
        detail:
          "Development assistant used to write and iterate programmatic Remotion components (never a traditional video editor).",
      },
    ],
    reels: [
      {
        id: "klepon-bumper",
        title: "KLEPON Identity Bumper",
        campaign: "Brand identity motion",
        duration: "15.00s",
        aspect: "16:9",
        resolution: "1920x1080",
        audio: false,
        audioLabel: "Silent visual bumper",
        poster: "/media/motionlab/klepon-bumper.jpg",
        video: "/media/motionlab/klepon-bumper.mp4",
        hook: "15-second mascot and division badge bumper connecting MotionLab identity to KLEPON.",
        detail: "16:9 full-HD silent bumper loop built for event openers and campaign sign-offs.",
      },
      {
        id: "oprec-videotron",
        title: "Open Recruitment 11.0 Videotron",
        campaign: "Campus videotron screen motion",
        duration: "35.00s",
        aspect: "16:9",
        resolution: "1920x1080",
        audio: false,
        audioLabel: "Silent videotron display",
        poster: "/media/motionlab/oprec-videotron.jpg",
        video: "/media/motionlab/oprec-videotron.mp4",
        hook: "High-legibility silent motion piece engineered for outdoor/campus videotron screens.",
        detail:
          "Showcases Digital Business, UI/UX Designer, and Mobile Programmer study tracks plus QR call-to-action.",
      },
      {
        id: "h7-teaser",
        title: "H-7 Open Recruitment Teaser",
        campaign: "Promotional countdown campaign",
        duration: "25.59s",
        aspect: "16:9",
        resolution: "2560x1440 master",
        audio: true,
        audioLabel: "Stereo audio",
        poster: "/media/motionlab/h7-teaser.jpg",
        video: "/media/motionlab/h7-teaser.mp4",
        hook: "Moody late-night desk teaser asking 'Which role is yours?' seven days before launch.",
        detail:
          "Mastered at 2560x1440 (transcoded for web playback) cutting across UI/UX, Mobile Programming, and PM artifacts.",
        reelUrl: "https://www.instagram.com/reel/DfXPl7PzZF8/",
      },
      {
        id: "hari-h-reel",
        title: "Recruitment Day Registration Guide",
        campaign: "Launch-day vertical presenter reel",
        duration: "43.60s",
        aspect: "9:16",
        resolution: "1080x1920",
        audio: true,
        audioLabel: "On-camera presenter audio",
        poster: "/media/motionlab/hari-h-reel.jpg",
        video: "/media/motionlab/hari-h-reel.mp4",
        hook: "On-camera 9:16 walkthrough guiding applicants step by step through the registration portal.",
        detail:
          "Vertical social reel combining on-camera hosting with screen callouts for division selection and required documents.",
        reelUrl: "https://www.instagram.com/reel/DfpL0grTkvI/",
      },
    ],
    playLabel: "Open screening room",
    silentTag: "Silent",
    audioTag: "Audio",
    igLinkLabel: "View Instagram Reel",
  },
  ledger: {
    heading: "Experience & organizational record",
    meta: "Every appointment, committee role, and lab stage listed without conflation",
    tabWork: "Work & practicum (3)",
    tabOrg: "Organizations & labs (4)",
    expandLabel: "Details",
    collapseLabel: "Hide",
    workItems: [
      {
        id: "eisd-practicum",
        role: "Assistant Web Application Development Practicum",
        org: "EISD Laboratory, Telkom University",
        period: "Sep 2026 to ~Sep 2027 (~1-yr appointment)",
        scopeBadge: "Practicum mentoring & curriculum",
        hook: "Mentors undergraduate web development cohorts and authors structured Git, collaboration, and middleware modules.",
        bullets: [
          "Guides practicum sessions and code reviews for web application development students.",
          "Authored structured learning modules covering GitHub, Git branching workflows, team collaboration, and HTTP middleware.",
        ],
        skills: ["laravel", "php", "git", "github"],
      },
      {
        id: "daspro-sql",
        role: "Assistant Database System",
        org: "DASPRO Laboratory, Telkom University",
        period: "Feb to May 2026",
        scopeBadge: "4 classes · incl. 1 international class",
        hook: "Taught relational SQL across 4 practicum classes (including 1 international class) with weekly lab feedback.",
        bullets: [
          "Delivered hands-on SQL instruction across 4 classes, including 1 English-medium international class.",
          "Covered DDL/DML, multi-table joins, subqueries, stored procedures, and triggers with weekly individual grading and feedback.",
        ],
        skills: ["mysql", "sql"],
      },
      {
        id: "produktifkuy",
        role: "Program Management Intern",
        org: "Produktifkuy",
        period: "Jul to Dec 2025",
        scopeBadge: "Program management & operations",
        hook: "Ran timelines, trackers, and cross-team coordination for 3+ monthly webinars reaching 100+ active participants per cycle.",
        bullets: [
          "Owned program planning, execution timelines, task assignments, progress trackers, and accountability reports (LPJ).",
          "Coordinated editorial and external partners to deliver 3+ webinars and workshops per month with 100+ active participants per cycle.",
          "Synthesized post-program participant feedback into operational improvements for subsequent cycles.",
        ],
        guardrailNote:
          "Scope boundary: Program management and operational execution (distinct from software product strategy).",
        skills: ["jira", "slack"],
      },
    ],
    orgGroups: [
      {
        id: "motionlab",
        org: "Mobile Innovation Laboratory (MotionLab)",
        headlineRole: "5 distinct chronological stages",
        periodSummary: "Nov 2025 to present",
        hook: "Progressed from study group trainee to 1st-place hackathon winner, Digital Business member, and PR Staff.",
        separationNote:
          "Recorded as five separate stages rather than a single continuous employment block.",
        records: [
          {
            title: "01 · Digital Business Study Group",
            period: "Nov 2025 to Jan 2026",
            status: "learning",
            statusLabel: "Learning curriculum",
            detail:
              "Completed structured Digital Business and PM curriculum alongside Jira, Slack, and GitHub workflow practice (OKR, BI, UAT, and QA practiced strictly as study coursework).",
          },
          {
            title: "02 · Digital Business Internship (Major Assignment)",
            period: "Feb 13 to 23, 2026",
            status: "executed",
            statusLabel: "Pitch assignment",
            detail:
              "Delivered the 15-minute CareerCode.id product and business pitch (7m deck + 8m Q&A) covering BPS gap data, Hybrid Evaluation Engine, GTM, and unit economics.",
            anchorHref: "/work/careercode",
            anchorLabel: "Open CareerCode slide deck",
          },
          {
            title: "03 · MotionHack 5.0",
            period: "Apr 14 to 17, 2026",
            status: "executed",
            statusLabel: "1st Place Winner",
            detail:
              "Competed as Digital Business in a 4-person sprint team, winning 1st Place with ObatIn (Family Medication Coordinator).",
            anchorHref: "/work/obatin",
            anchorLabel: "Open ObatIn case",
          },
          {
            title: "04 · Digital Business Member",
            period: "Sep 2026 to present",
            status: "executed",
            statusLabel: "Active member",
            detail: "Inducted into official Digital Business division membership.",
          },
          {
            title: "05 · Public Relations Staff",
            period: "Nov 2026 to present",
            status: "executed",
            statusLabel: "Active staff",
            detail:
              "Executes Public Relations, Social Media Management, Content Production, Promotional Campaigns, and Media Partnerships.",
            anchorHref: "/motionlab",
            anchorLabel: "Open MotionLab stage",
          },
        ],
      },
      {
        id: "eisd-hrd",
        org: "EISD Laboratory · Enabler Division (HRD)",
        headlineRole: "Staff of Enabler Division (HRD)",
        periodSummary: "Sep 2026 to ~Sep 2027 · Bandung",
        hook: "Division supervision active; upcoming external company visit tracked transparently as planned.",
        separationNote: "Executed and not-yet-executed responsibilities are separated explicitly.",
        records: [
          {
            title: "Supervisor (Division Oversight)",
            period: "Sep 2026 to present",
            status: "executed",
            statusLabel: "Executed",
            detail: "Active division oversight, member coordination, and operational task tracking.",
          },
          {
            title: "Public Relations · Company Visit",
            period: "Scheduled within term",
            status: "planned",
            statusLabel: "Planned · not started",
            detail: "Upcoming Company Visit program; listed separately and not counted as completed work.",
          },
        ],
      },
      {
        id: "cci",
        org: "Central Computer Improvement (CCI)",
        headlineRole: "Staff of Research & Development (R&D)",
        periodSummary: "Jan 2026 (1-year period)",
        hook: "Contributed external partner backend engineering on the CMS Pelita Bahagia engagement.",
        records: [
          {
            title: "External Partner Backend Development",
            period: "Sep to Nov 2026 (~1 mo active build)",
            status: "executed",
            statusLabel: "Executed",
            detail:
              "Backend Developer on CMS Pelita Bahagia for Yayasan Pelita Bahagia Anak Nusantara alongside separate Frontend and Full-stack teammates.",
            anchorHref: "/work/pelita-bahagia",
            anchorLabel: "Open Pelita Bahagia case",
          },
        ],
      },
      {
        id: "sre",
        org: "Society of Renewable Energy (SRE) Telkom University",
        headlineRole: "3 separate organizational & committee records",
        periodSummary: "Jul to Nov 2025",
        hook: "Official division staff appointment, SREssay sponsorship outreach, and two 2025 field events.",
        separationNote: "Kept as three distinct appointments rather than merged into one title.",
        records: [
          {
            title: "Organizational Staff / Staff of Division (Pengurus, Staf Bidang)",
            period: "Sep to Nov 2025",
            status: "executed",
            statusLabel: "TAK-verified membership",
            detail:
              "Official university student-organization staff role (not volunteer), verified by TAK-approved submission dated Nov 30, 2025 (2024/2025 Executive Board Accountability Report).",
          },
          {
            title: "Sponsor Staff · SREssay Committee",
            period: "Jul to Nov 2025",
            status: "executed",
            statusLabel: "Committee role",
            detail:
              "Separate committee appointment managing external partnership outreach and sending 5+ sponsorship proposals.",
          },
          {
            title: "2025 Event Contributions (Teach & Reach + SRE x Lab ESDM)",
            period: "2025",
            status: "executed",
            statusLabel: "LO & documentation",
            detail:
              "Event documentation and participant coordination as Liaison Officer (LO) for Teach & Reach at SMK Negeri 4 Bandung and SRE Tel-U x Laboratorium ESDM.",
          },
        ],
      },
    ],
  },
  aboutHome: {
    heading: "Rizky Ananda Herly",
    lead: "Information Systems undergraduate at Telkom University.",
    body: "Backend rules, relational schemas, business cases, and programmatic motion.",
    facts: [
      { value: "3", label: "Shipped team systems" },
      { value: "1st", label: "Place at MotionHack 5.0" },
      { value: "4", label: "SQL lab classes taught" },
    ],
    cta: "Full profile & record",
    cvLabel: "Download CV (PDF)",
    cvNote: "Summary CV · email for custom role brief",
  },
  aboutPage: {
    title: "The Front Office",
    lead:
      "Information Systems student at Telkom University, Bandung. Working across Laravel backend, MySQL schemas, digital business scoping, and programmatic motion.",
    paragraphs: [
      "Training in the School of Industrial Engineering shaped a simple habit: map who holds authority, what each state transition mutates, and whether unit economics survive real costs before writing controllers.",
      "Across DASPRO, EISD, MotionLab, and CCI R&D, I teach SQL and Git workflows while shipping software and campaigns alongside UI/UX designers, mobile programmers, and fellow engineers.",
    ],
    educationTitle: "Education",
    educationSchool: "Telkom University",
    educationDegree: "S1 Information Systems",
    educationLocation: "Bandung, Indonesia",
    stackTitle: "Verified stack & production tools",
    guardrailTitle: "Attribution standard",
    guardrailBody:
      "Personal scope is separated from team deliverables on every record. Prototype UI metrics, declined payment gateways, pitch concepts, and planned lab programs are labelled explicitly.",
  },
  caseLabels: {
    backToWork: "Back to /work",
    role: "Verified role",
    period: "Period",
    teamBoundary: "Team composition",
    myScope: "My isolated contribution",
    teamScope: "Teammates' scope",
    playPreview: "Play showcase video",
    pausePreview: "Pause video",
    verifiedLinks: "Verified public links",
    nextCase: "Next record",
    erdTitle: "Anonymized relational schema (rebuilt from public migrations)",
    erdSubtitle: "Filter by operational domain to inspect foreign keys and audit tables",
  },
  footer: {
    prompt: "Open for backend, systems, product, or creative-tech internships.",
    copyHint: "Click to copy",
    copied: "Copied",
    backTop: "Back to top",
    colIndex: "Routes",
    colVerify: "Profiles",
    colDirect: "Documents",
    cvPlaceholderLabel: "Curriculum Vitae (PDF)",
    colophon: "Next.js · GSAP · Lenis · OGL · Bandung, Indonesia",
  },
  cmdk: {
    placeholder: "Jump to a route, case study, reel, or action...",
    empty: "No matching record found.",
    groupNavigate: "Routes",
    groupCases: "Case studies",
    groupReels: "MotionLab reels",
    groupActions: "Theme, language & actions",
    switchLang: "Switch language to Bahasa Indonesia",
    switchThemeLight: "Switch theme to Light Paper",
    switchThemeDark: "Switch theme to Dark Charcoal",
    copyEmail: "Copy email (rizkyherly14@gmail.com)",
    openCv: "Open Curriculum Vitae (PDF)",
  },
  notFound: {
    code: "404 · Record not found",
    title: "This route has no matching entry.",
    body: "Return to the main story or open the /work press wheel.",
    cta: "Back to home",
  },
};

const ID: SiteDictionary = {
  lang: "id",
  htmlLang: "id",
  localeSwitchLabel: "EN",
  localeSwitchHref: "/",
  meta: {
    title: "Rizky Ananda Herly | Sistem Informasi & Backend",
    description:
      "Portofolio Rizky Ananda Herly (Herky) di Telkom University: backend Laravel, skema MySQL, bisnis digital, dan programmatic motion.",
    workTitle: "Karya Pilihan :: Press Wheel",
    workDescription:
      "Tiga sistem tim terbangun (ObatIn, Warehouse Track, CMS Pelita Bahagia) serta pitch bisnis CareerCode.id oleh Rizky Ananda Herly.",
    pitchTitle: "CareerCode.id :: Materi Pitch Per-Slide",
    pitchDescription:
      "Tugas pitch 15 menit Magang Digital Business MotionLab: data BPS, Hybrid Feedback Engine, GTM, dan proyeksi finansial.",
    motionlabTitle: "Panggung PR MotionLab",
    motionlabDescription:
      "Kampanye publikasi, materi videotron kampus, dan produksi video terprogram Remotion di Mobile Innovation Laboratory.",
    recordTitle: "Rekam Jejak & Organisasi",
    recordDescription:
      "Catatan terverifikasi asisten praktikum SQL dan web, manajemen program, serta organisasi di Telkom University.",
    aboutTitle: "Profil :: The Front Office",
    aboutDescription:
      "Profil akademik, perangkat teknologi, dan standar atribusi proyek Rizky Ananda Herly di Telkom University, Bandung.",
  },
  hud: {
    city: "BDG",
    status: "STATUS::OPEN_TO_WORK",
    affiliation: "TEL-U · SISTEM INFORMASI",
  },
  nav: {
    home: "Beranda",
    work: "Karya",
    pitch: "CareerCode",
    motionlab: "MotionLab",
    ledger: "Rekam Jejak",
    about: "Profil",
    menu: "Menu",
    close: "Tutup",
    cmdk: "Pintasan",
    skip: "Langsung ke konten (#main)",
    themeLight: "Kertas terang",
    themeDark: "Grafit gelap",
  },
  hero: {
    fullName: "Rizky Ananda Herly",
    roleLine: "Backend, desain database & bisnis digital",
    universityLine: "Sistem Informasi · Telkom University",
    statement: "Sistem, skema relasional, dan produk yang terjaga tetap",
    accentPhrase: "akuntabel.",
    primaryCta: "Buka roda karya",
    secondaryCta: "Pintasan cepat",
    scrollHint: "Gulir",
    ghostSayType: "Mona Sans · tebal",
    ghostSayColor: "Aksen #2541ff",
    ghostSayDone: "Siap. Tarik sudut bingkai",
    ghostSayDrag: "Kembali presisi ke grid",
  },
  decide: {
    eyebrow: "Cara berpikir",
    stepWord: "Keputusan",
    rawLabel: "Draf awal",
    boardName: "Manifesto",
    textLead: "Sistem yang andal lahir dari seratus keputusan kecil skema dan lingkup secara",
    textKey: "terukur",
    stages: [
      { label: "Ukuran", field: "size", say: "Perjelas gagasan utamanya." },
      { label: "Bobot", field: "weight", say: "Kunci hierarki visual." },
      { label: "Ritme", field: "spacing", say: "Kerapatan pas lebih lega dibaca." },
      { label: "Kontras", field: "colour", say: "Cukup satu aksen tegas." },
      { label: "Bukti", field: "detail", say: "Lingkup jelas. Siap rilis." },
    ],
    fields: {
      font: "Huruf",
      size: "Ukuran",
      weight: "Bobot",
      tracking: "Spasi",
      leading: "Tinggi baris",
      accent: "Aksen",
      underline: "Garis bukti",
      off: "Mati",
    },
  },
  split: {
    wordA: "Sistem",
    wordB: "Bisnis",
    heading: "Dua kacamata.\nSatu standar kerja.",
    lede: "Satu sisi memetakan foreign key, RBAC, dan log stok. Sisi lain menguji apakah unit economics bertahan menghadapi biaya nyata.",
  },
  outro: {
    marquee: "Mari bangun sistem yang rapi",
    ctaTop: "Profil &",
    ctaBottom: "kontak",
  },
  workView: {
    wheelLabel: "Wheel",
    gridLabel: "Grid",
    listLabel: "List",
    openCase: "Lihat studi kasus",
    openPitch: "Buka slide pitch",
    allWorkCta: "Buka Roda Karya (/id/work)",
    wheelHint: "Gulir, geser, atau tekan tombol panah",
  },
  principlesHeading: "Prinsip kerja",
  principlesMeta: "Tiga aturan pada karya nyata",
  principles: [
    {
      num: "01",
      title: "Validasi sebelum membangun",
      summary: "Ukur masalah pasar dan unit economics sebelum jam koding.",
      proofLabel: "Lihat pitch CareerCode",
      href: "/id/work/careercode",
    },
    {
      num: "02",
      title: "Rancang demi integritas data",
      summary: "Pisahkan hak akses dan log audit agar stok selalu konsisten.",
      proofLabel: "Buka Warehouse Track",
      href: "/id/work/warehouse-track",
    },
    {
      num: "03",
      title: "Komunikasikan lewat motion",
      summary: "Padukan ketajaman sistem dengan kampanye dan video React.",
      proofLabel: "Buka panggung MotionLab",
      href: "/id/motionlab",
    },
  ],
  workHeading: "Karya pilihan.",
  workMeta: "Sistem terbangun & pitch bisnis",
  workColumns: {
    index: "No.",
    project: "Sistem",
    role: "Peran terverifikasi",
    stack: "Tag",
    action: "Buka",
  },
  projects: [
    {
      index: "01",
      slug: "obatin",
      title: "ObatIn",
      subtitle: "Koordinator Obat Keluarga",
      period: "MotionHack 5.0 · 14 s.d. 17 Apr 2026",
      yearShort: "2026",
      contextTag: "Juara 1 · MotionHack 5.0",
      badge: "Juara 1",
      role: "Digital Business",
      cardTags: ["DIGITAL BUSINESS", "JUARA 1"],
      cardLine: "MVP koordinator jadwal obat keluarga offline-first dalam sprint 4 hari.",
      emblemBrand: "flutter",
      teamBoundary:
        "Tim sprint 4 orang: 2 UI/UX Designer, 1 Flutter Mobile Programmer, 1 Digital Business (Rizky).",
      hook: "Juara 1 MotionHack 5.0. MVP pendamping jadwal obat keluarga offline-first yang dirumuskan dan dipresentasikan dalam 4 hari.",
      summary:
        "Aplikasi mobile koordinator jadwal obat bagi keluarga lintas generasi yang mendampingi pengobatan rutin lansia dari satu perangkat bersama secara offline-first.",
      poster: "/media/work/obatin.jpg",
      video: "/media/work/obatin.mp4",
      videoDuration: "19.50s",
      mediaLabel: "Pratinjau UI prototipe · 19.50s",
      mediaDisclaimer:
        "Angka 84% Daily Adherence pada video murni merupakan visualisasi UI prototipe, bukan telemetri pengguna produksi.",
      stack: [
        { key: "flutter", name: "Flutter (MVP tim)" },
        { key: "dart", name: "Dart" },
        { key: "figma", name: "PRD & Pitch Deck" },
      ],
      myScope: [
        "Menyusun Product Requirements Document (PRD), positioning produk, dan value proposition utama.",
        "Menentukan prioritas fitur MVP agar realistis diselesaikan penuh dalam sprint 4 hari.",
        "Merancang analisis pasar dan kompetitor, model bisnis freemium, serta proyeksi finansial.",
        "Menjaga sinkronisasi lintas peran selama sprint dan memimpin penyusunan pitch deck final.",
      ],
      teamScope: [
        "Alur riset UX, sistem desain antarmuka mobile, dan prototipe layar Figma (2 UI/UX Designer).",
        "Implementasi aplikasi Flutter offline-first, penyimpanan lokal, dan pengingat jadwal obat (1 Mobile Programmer).",
      ],
      chapters: {
        problem: {
          heading: "01. Masalah & realita pendampingan keluarga",
          body: [
            "Keluarga yang merawat orang tua dengan obat rutin seperti hipertensi atau diabetes sering mengandalkan catatan kertas dan grup chat. Dosis mudah terlewat saat jadwal jaga bergantian.",
            "Aplikasi pengingat obat global umumnya mengasumsikan setiap lansia memegang ponsel pintar sendiri yang selalu online. ObatIn dirancang khusus untuk skenario satu perangkat keluarga bersama secara offline-first.",
          ],
          highlights: [
            { label: "Durasi sprint", value: "4 hari (14 s.d. 17 Apr)" },
            { label: "Capaian", value: "Juara 1 · MotionHack 5.0" },
            { label: "Arsitektur", value: "MVP Flutter offline-first" },
          ],
        },
        architecture: {
          heading: "02. Lingkup MVP & model bisnis",
          body: [
            "Agar selesai tuntas dalam 96 jam, lingkup MVP dikunci pada empat alur inti: pemilih anggota keluarga, jadwal harian, pencatatan konsumsi cepat, dan peringatan sisa stok tablet.",
            "Model freemium memadukan fitur dasar gratis bagi pendamping tunggal dengan paket keluarga terjangkau untuk koordinasi multi-pendamping dan rekap riwayat kepatuhan bagi dokter.",
          ],
        },
        craft: {
          heading: "03. Sinkronisasi sprint & kejujuran data visual",
          body: [
            "Selama 4 hari kompetisi, kriteria penerimaan di PRD diselaraskan ketat antara komponen Figma dan model data Dart agar tidak ada layar yang gagal diimplementasikan.",
          ],
          callout:
            "Catatan verifikasi: ObatIn_Final_1080p.mp4 (19.50s) menampilkan alur prototipe kompetisi. Angka 84% Daily Adherence di layar adalah ilustrasi antarmuka prototipe, bukan klaim metrik pengguna nyata.",
        },
        outcome: {
          heading: "04. Hasil & bukti publik",
          body: [
            "Meraih Juara 1 MotionHack 5.0 di Mobile Innovation Laboratory (MotionLab) berdasarkan ketajaman masalah, kelayakan MVP, model bisnis, dan eksekusi pitch.",
          ],
        },
      },
      links: [
        {
          label: "Halaman proyek MotionLab",
          href: "https://motionlaboratory.com/project/detailProject/10/",
          kind: "live",
        },
        {
          label: "Repositori GitHub (TIM-TIGA)",
          href: "https://github.com/Motion-Hack-5-0/TIM-TIGA",
          kind: "repo",
        },
      ],
    },
    {
      index: "02",
      slug: "warehouse-track",
      title: "Warehouse Track",
      subtitle: "Sistem Manajemen Gudang Ekspor Kopi",
      period: "Akademik MPSI · Apr s.d. Jun 2026",
      yearShort: "2026",
      contextTag: "13 Modul · Laravel 11 & MySQL",
      role: "Backend Developer & Database Designer",
      cardTags: ["BACKEND & DB", "15 TABEL"],
      cardLine: "Ketertelusuran gudang kopi ekspor mencakup inbound, QC, dan RBAC.",
      emblemBrand: "mysql",
      teamBoundary:
        "Tim akademik 4 orang: PM/Analyst/UIUX, Backend & DB Designer (Rizky), UIUX/Tester, serta UIUX/Tester/DB.",
      hook: "Sistem ketertelusuran gudang kopi ekspor 13 modul berbasis Laravel 11 & MySQL dengan fokus RBAC dan akurasi stok.",
      summary:
        "Aplikasi web monitoring pergerakan barang gudang yang menggantikan pencatatan manual menjadi sistem terintegrasi untuk inbound, kapasitas rak, inspeksi QC, karantina reject, dan stock opname.",
      poster: "/media/work/warehouse-track.jpg",
      video: "/media/work/warehouse-track.mp4",
      videoDuration: "22.50s",
      mediaLabel: "Animated showcase preview · 22.50s",
      mediaDisclaimer:
        "Video ini merupakan Animated Showcase Preview alur sistem, didampingi skema ERD 15 tabel anonim yang direkonstruksi langsung dari migrasi publik Laravel.",
      stack: [
        { key: "laravel", name: "Laravel 11" },
        { key: "php", name: "PHP / Blade" },
        { key: "mysql", name: "MySQL" },
        { key: "git", name: "Git" },
      ],
      myScope: [
        "Merancang skema database relasional MySQL dan migrasi Laravel untuk produk, gudang, zona/rak, vendor, serta jejak audit.",
        "Membangun logika backend penerimaan inbound, alokasi kapasitas lokasi penyimpanan, parameter inspeksi QC, dan penanganan barang reject/karantina.",
        "Mengembangkan rekonsiliasi stock opname dan log penyesuaian stok demi menjaga konsistensi stok lintas proses.",
        "Mengonfigurasi Role-Based Access Control (RBAC) untuk tiga aktor: Staf Gudang, Manajer Gudang, dan Requester.",
      ],
      teamScope: [
        "Manajemen proyek, analisis kebutuhan sistem, dan perancangan antarmuka di seluruh 13 modul aplikasi.",
        "Implementasi tampilan Blade serta pengujian fungsionalitas di setiap dashboard peran.",
      ],
      chapters: {
        problem: {
          heading: "01. Kendala operasional gudang ekspor",
          body: [
            "Pencatatan palet kopi berbasis kertas memperlambat pencarian lokasi rak, membuat dokumen hasil Quality Control rawan terselip, dan menunda persetujuan pengiriman ekspor oleh manajer.",
            "Sistem ERP skala besar seperti Odoo terlalu kompleks dan mahal bagi operasional gudang pabrik menengah, sehingga dibutuhkan WMS web yang ringkas dan presisi.",
          ],
          highlights: [
            { label: "Cakupan sistem", value: "13 modul fungsional" },
            { label: "Pembagian peran", value: "Staf · Manajer · Requester" },
            { label: "Teknologi inti", value: "Laravel 11 · Blade · MySQL" },
          ],
        },
        architecture: {
          heading: "02. Skema relasional & isolasi cakupan backend",
          body: [
            "Kontribusi individu saya berfokus menjaga keutuhan angka stok di setiap perpindahan status: mulai dari kedatangan barang vendor, uji parameter QC, pemisahan karantina, hingga perhitungan fisik stock opname.",
            "Telusuri 15 tabel relasional di bawah ini yang disusun ulang langsung dari file migrasi publik herkkyy/Warehouse-Management-System.",
          ],
          hasWmsErd: true,
        },
        craft: {
          heading: "03. Isolasi hak akses & jejak audit",
          body: [
            "Staf Gudang memiliki panel aksi cepat lapangan, Manajer Gudang mengawasi kapasitas rak dan otorisasi laporan, sementara Requester memantau status pemenuhan permintaan secara mandiri.",
            "Setiap perubahan data penting mencatat nilai lama dan baru dalam format JSON pada tabel activity_logs agar selisih stok dapat dilacak secara transparan.",
          ],
          callout:
            "Catatan media: WarehouseTrack_Preview_1080p.mp4 disajikan secara eksplisit sebagai Animated Showcase Preview. Naskah internal akademik dijaga tetap privat; kode publik dapat diperiksa di GitHub.",
        },
        outcome: {
          heading: "04. Hasil & repositori",
          body: [
            "Berhasil diimplementasikan melalui tahapan SDLC lengkap dengan pemisahan controller per peran, riwayat migrasi terstruktur, dan rekonsiliasi inventori real-time.",
          ],
        },
      },
      links: [
        {
          label: "Repositori GitHub (kode Laravel 11)",
          href: "https://github.com/herkkyy/Warehouse-Management-System",
          kind: "repo",
        },
      ],
    },
    {
      index: "03",
      slug: "pelita-bahagia",
      title: "CMS Pelita Bahagia",
      subtitle: "Situs Publik, Admin CMS & REST API Yayasan",
      period: "CCI R&D · Sep s.d. Nov 2026 (~1 bln aktif)",
      yearShort: "2026",
      contextTag: "Laravel 12 · Livewire 3 · Peran Backend",
      role: "Backend Developer (bukan full-stack)",
      cardTags: ["BACKEND DEV", "LARAVEL 12"],
      cardLine: "Modul admin CMS, REST API, dan prototipe Midtrans Snap untuk yayasan.",
      emblemBrand: "laravel",
      teamBoundary:
        "Tim mitra CCI R&D 3 peran terpisah: Frontend Developer, Full-stack Developer, dan Backend Developer (Rizky).",
      hook: "Pengembangan backend, modul admin CMS, REST API, serta prototipe integrasi Midtrans Snap untuk Yayasan Pelita Bahagia Anak Nusantara.",
      summary:
        "Platform manajemen konten dan program berbasis Laravel 12 melalui CCI R&D bagi Yayasan Pelita Bahagia Anak Nusantara untuk mengelola program sosial, kegiatan, galeri, dan informasi donasi.",
      poster: "/media/work/pelita-bahagia.jpg",
      video: "/media/work/pelita-bahagia.mp4",
      videoDuration: "22.00s",
      mediaLabel: "Pratinjau tim · 22.00s",
      mediaDisclaimer:
        "Video menampilkan hasil gabungan tim; peran saya murni Backend Developer (bukan full-stack). Integrasi Midtrans Snap merupakan prototipe, bukan produksi.",
      stack: [
        { key: "php", name: "PHP 8.2+" },
        { key: "laravel", name: "Laravel 12" },
        { key: "livewire", name: "Livewire 3 & Volt" },
        { key: "tailwind", name: "Tailwind CSS" },
        { key: "vite", name: "Vite" },
        { key: "midtrans", name: "Midtrans SDK (prototipe)" },
      ],
      myScope: [
        "Membangun logika backend, migrasi database, dan endpoint REST API untuk program yayasan, jadwal kegiatan, galeri, metrik dampak, serta pengaturan situs.",
        "Mengembangkan prototipe integrasi pembayaran donasi menggunakan Midtrans Snap (Midtrans PHP SDK).",
        "Menyelaraskan struktur data dan alur status konten dengan rekan Frontend dan Full-stack Developer.",
      ],
      teamScope: [
        "Antarmuka halaman publik, tata letak responsif Blade/Livewire, dan polesan interaksi visual (rekan Frontend & Full-stack).",
        "Integrasi lintas layer pada repositori publik kanonik bersama.",
      ],
      chapters: {
        problem: {
          heading: "01. Kebutuhan publikasi yayasan",
          body: [
            "Yayasan Pelita Bahagia Anak Nusantara membutuhkan sistem pengelolaan mandiri agar pengurus dapat memperbarui program beasiswa, jadwal kegiatan sosial, dokumentasi, dan paket donasi secara rapi.",
          ],
          highlights: [
            { label: "Mitra", value: "Yayasan Pelita Bahagia via CCI R&D" },
            { label: "Peran saya", value: "Backend Developer (spesifik)" },
            { label: "Teknologi", value: "PHP 8.2+ · Laravel 12 · Livewire 3" },
          ],
        },
        architecture: {
          heading: "02. Modul backend & keputusan prototipe Midtrans",
          body: [
            "Struktur data dirancang mencakup penyederhanaan status publikasi, rentang tanggal kegiatan, paket donasi, dan pengaturan profil yayasan yang melayani panel admin sekaligus REST API.",
            "Saya juga membangun prototipe integrasi Midtrans Snap untuk alur donasi daring. Setelah mempertimbangkan aspek perpajakan dan biaya transaksi per pembayaran, pihak yayasan memutuskan tidak mengaktifkan payment gateway ke tahap produksi.",
          ],
        },
        craft: {
          heading: "03. Kejelasan batas kontribusi",
          body: [
            "Kontrak validasi dan migrasi yang rapi memudahkan kolaborasi paralel antara peran Backend, Frontend, dan Full-stack selama masa pengerjaan aktif satu bulan.",
          ],
          callout:
            "Catatan batas klaim: PelitaBahagia_CMS_1080p.mp4 (22.00s) adalah pratinjau tim. Integrasi Midtrans Snap dicatat jujur sebagai prototipe teknis sesuai keputusan finansial yayasan.",
        },
        outcome: {
          heading: "04. Hasil & repositori kanonik",
          body: [
            "Diselesaikan melalui divisi R&D Central Computer Improvement (CCI) pada periode kolaborasi Sep s.d. Nov 2026.",
          ],
        },
      },
      links: [
        {
          label: "Repositori publik kanonik (CMS-PelitaBahagia)",
          href: "https://github.com/zoeeyy21/CMS-PelitaBahagia",
          kind: "repo",
        },
      ],
    },
  ],
  processHeading: "Alurnya.",
  processSub: "Dari pemetaan masalah ke sistem terverifikasi",
  processStages: [
    {
      num: "01",
      title: "Ukur hambatan nyata",
      detail: "Pisahkan alur inti MVP dari fitur tambahan yang mahal.",
      artifact: "PRD · unit economics",
    },
    {
      num: "02",
      title: "Modelkan kebenaran tabel",
      detail: "Kunci skema ternormalisasi, foreign key, dan RBAC di awal.",
      artifact: "ERD · migrasi · RBAC",
    },
    {
      num: "03",
      title: "Pangkas friksi layar",
      detail: "Status tegas supaya operator bertindak tanpa menebak.",
      artifact: "Alur tugas · kontrak API",
    },
    {
      num: "04",
      title: "Bangun modular",
      detail: "Controller rapi, log audit JSON, dan percabangan Git bersih.",
      artifact: "Laravel · SQL · Git",
    },
    {
      num: "05",
      title: "Tulis batas secara jujur",
      detail: "Pisahkan prototipe dari produksi dan kemas lewat motion.",
      artifact: "QA · pitch deck · Remotion",
    },
  ],
  pitch: {
    id: "careercode",
    title: "CareerCode.id",
    badge: "Tugas konsep & pitch · bukan aplikasi yang dibangun",
    yearShort: "2026",
    cardTags: ["KONSEP PITCH", "MOTIONLAB"],
    cardLine: "Perencanaan produk & proyeksi finansial 15 menit simulasi tes teknis.",
    openPitchLabel: "Telusuri materi per-slide",
    period: "13 s.d. 23 Feb 2026",
    format: "Magang Digital Business MotionLab · pitch 15 menit (7m materi + 8m tanya jawab)",
    hook: "Konsep platform simulasi tes teknis untuk menekan kecemasan live-coding lulusan baru melalui Hybrid Feedback Engine.",
    summary:
      "Disusun sebagai tugas utama individu pada Digital Business Internship MotionLab. Berangkat dari data TPT lulusan universitas BPS (5,18%), CareerCode.id mengusulkan latihan debugging, optimasi query, dan refactoring berbasis pola lowongan industri lokal dengan kombinasi Static Code Analysis murah dan AI on-demand.",
    disclaimer:
      "Murni tugas perencanaan produk dan pitching bisnis (konsep, GTM, dan proyeksi finansial). Bukan aplikasi yang dikodekan atau diluncurkan.",
    stats: [
      {
        value: "5,18%",
        label: "TPT lulusan universitas (BPS)",
        note: "Data dasar kesenjangan kesiapan lulusan kampus menghadapi seleksi teknis industri.",
      },
      {
        value: "Rp 49rb",
        label: "Langganan B2C per bulan",
        note: "Harga ramah mahasiswa untuk akses simulasi berbatas waktu dan penjelasan logika AI.",
      },
      {
        value: "±100",
        label: "Pengguna berbayar titik impas",
        note: "Target penetrasi awal 5% dari ±2.000 mahasiswa IT di satu kampus percontohan.",
      },
      {
        value: "+Rp 2,9jt",
        label: "Proyeksi surplus bulanan",
        note: "Pendapatan Rp 4,9 juta/bln pada 100 pelanggan dikurangi estimasi biaya server & API ±Rp 2,0 juta/bln.",
      },
    ],
    pillars: [
      {
        title: "Simulasi Contextual Engineering",
        detail:
          "Materi dikurasi dari analisis deskripsi lowongan perusahaan nasional: debugging, optimasi query SQL, dan refaktorisasi bertekanan waktu.",
      },
      {
        title: "Hybrid Feedback Engine",
        detail:
          "Lapis pertama menjalankan Static Code Analysis instan dan hemat biaya; lapis kedua memanggil AI on-demand agar margin operasional terjaga.",
      },
      {
        title: "Ekspansi B2C Komunitas ke B2B Kampus",
        detail:
          "Validasi awal di mahasiswa tingkat akhir (0 s.d. 3 bln), ekspansi komunitas (4 s.d. 12 bln), lalu lisensi kolektif kampus dan corporate pre-screening.",
      },
    ],
    slides: [
      {
        src: "/media/careercode/cover.jpg",
        title: "Slide 01 · Akar Masalah & Contextual Engineering",
        caption: "Tesis pembuka dari presentasi 15 menit Digital Business Internship MotionLab.",
        width: 1280,
        height: 720,
        pillarTitle: "Mengapa lulusan baru membeku saat live-coding",
        pillarDetail:
          "Berangkat dari angka TPT universitas BPS 5,18%: CareerCode mengganti teka-teki algoritma abstrak dengan latihan debugging, optimasi query SQL, dan refactoring sesuai pola lowongan lokal.",
        statIndices: [0, 1],
      },
      {
        src: "/media/careercode/business-model.jpg",
        title: "Slide 02 · Hybrid Engine & Model B2C/B2B",
        caption: "Skema Free Tier analisis statis, paket Rp 49.000/bulan, dan ekspansi lisensi kampus.",
        width: 1280,
        height: 720,
        pillarTitle: "Menjaga margin dengan arsitektur evaluasi 2 lapis",
        pillarDetail:
          "Static Code Analysis di lapis pertama menekan biaya komputasi mendekati nol; penjelasan AI hanya dipanggil sesuai permintaan sehingga harga mahasiswa Rp 49.000/bln tetap sehat.",
        statIndices: [1, 2],
      },
      {
        src: "/media/careercode/financial-projection.jpg",
        title: "Slide 03 · Unit Economics & Titik Impas",
        caption: "Simulasi pendapatan Rp 4,9 juta/bulan dibanding biaya operasional ±Rp 2,0 juta/bulan.",
        width: 1280,
        height: 720,
        pillarTitle: "100 pelanggan berbayar menutup penuh biaya dasar",
        pillarDetail:
          "Akuisisi 5% dari ±2.000 mahasiswa IT di satu kampus (±100 pengguna) menghasilkan Rp 4,9 juta/bln di atas biaya server & API ±Rp 2,0 juta/bln, mencetak proyeksi surplus +Rp 2,9 juta/bln.",
        statIndices: [2, 3],
      },
    ],
    deckCaption: "Presentasi interaktif · gunakan Prev/Next atau tombol panah untuk tiap slide",
  },
  motionlab: {
    heading: "Panggung PR MotionLab",
    roleLine: "Public Relations Staff · Mobile Innovation Laboratory (Nov 2026 s.d. sekarang)",
    scopeSummary:
      "Cakupan terverifikasi: Public Relations, Social Media Management, Content Production, Promotional Campaigns, dan Media Partnerships.",
    posterRuleNote:
      "Sorot kartu untuk memutar pratinjau · klik atau ketuk untuk ruang putar ber-audio",
    toolsHeading: "Alur produksi & klasifikasi akurat perangkat kerja",
    tools: [
      {
        key: "capcut",
        name: "CapCut",
        classification: "Penyuntingan video & produksi kampanye sosial",
        detail: "Penyusunan ritme potongan gambar, teks layar, dan materi kampanye media sosial.",
      },
      {
        key: "remotion",
        name: "Remotion",
        classification: "Framework video terprogram berbasis React",
        detail: "Komposisi gerak presisi per-frame menggunakan komponen kode React menjadi video 1080p.",
      },
      {
        key: "claude",
        name: "Claude Code",
        classification: "Asisten pengembangan kode untuk Remotion",
        detail:
          "Alat bantu coding AI untuk menulis dan mengiterasi komponen video terprogram di Remotion (bukan aplikasi edit video konvensional).",
      },
    ],
    reels: [
      {
        id: "klepon-bumper",
        title: "Video Bumper Identitas KLEPON",
        campaign: "Motion identitas visual",
        duration: "15.00s",
        aspect: "16:9",
        resolution: "1920x1080",
        audio: false,
        audioLabel: "Bumper visual tanpa suara",
        poster: "/media/motionlab/klepon-bumper.jpg",
        video: "/media/motionlab/klepon-bumper.mp4",
        hook: "Bumper maskot dan lencana divisi berdurasi 15 detik untuk identitas kampanye KLEPON MotionLab.",
        detail: "Format 16:9 Full HD tanpa audio untuk pembuka dan penutup materi acara.",
      },
      {
        id: "oprec-videotron",
        title: "Materi Videotron Open Recruitment 11.0",
        campaign: "Motion layar videotron kampus",
        duration: "35.00s",
        aspect: "16:9",
        resolution: "1920x1080",
        audio: false,
        audioLabel: "Visual videotron tanpa suara",
        poster: "/media/motionlab/oprec-videotron.jpg",
        video: "/media/motionlab/oprec-videotron.mp4",
        hook: "Materi gerak keterbacaan tinggi tanpa suara untuk penayangan layar videotron Open Recruitment 11.0.",
        detail:
          "Menampilkan jalur Digital Business, UI/UX Designer, dan Mobile Programmer beserta kode QR pendaftaran.",
      },
      {
        id: "h7-teaser",
        title: "Teaser H-7 Open Recruitment",
        campaign: "Kampanye hitung mundur rekrutmen",
        duration: "25.59s",
        aspect: "16:9",
        resolution: "Master 2560x1440",
        audio: true,
        audioLabel: "Audio stereo",
        poster: "/media/motionlab/h7-teaser.jpg",
        video: "/media/motionlab/h7-teaser.mp4",
        hook: "Teaser atmosfer kerja malam dengan pertanyaan 'Which role is yours?' tujuh hari jelang pembukaan.",
        detail:
          "Master 2K 2560x1440 (dioptimasi ke MP4 web) yang memotong cepat artefak kerja UI/UX, Mobile Programming, dan PM.",
        reelUrl: "https://www.instagram.com/reel/DfXPl7PzZF8/",
      },
      {
        id: "hari-h-reel",
        title: "Panduan Registrasi Hari-H Open Recruitment",
        campaign: "Reel vertikal presenter hari pembukaan",
        duration: "43.60s",
        aspect: "9:16",
        resolution: "1080x1920",
        audio: true,
        audioLabel: "Audio presenter di depan kamera",
        poster: "/media/motionlab/hari-h-reel.jpg",
        video: "/media/motionlab/hari-h-reel.mp4",
        hook: "Panduan vertikal 9:16 di depan kamera yang menuntun pendaftar melewati alur portal registrasi.",
        detail:
          "Menggabungkan narasi langsung presenter dengan tangkapan layar pemilihan divisi serta berkas persyaratan.",
        reelUrl: "https://www.instagram.com/reel/DfpL0grTkvI/",
      },
    ],
    playLabel: "Buka ruang putar",
    silentTag: "Tanpa suara",
    audioTag: "Audio",
    igLinkLabel: "Lihat Instagram Reel",
  },
  ledger: {
    heading: "Rekam jejak kerja & organisasi",
    meta: "Setiap masa jabatan, kepanitiaan, dan tahapan laboratorium ditulis terpisah tanpa penggabungan",
    tabWork: "Kerja & praktikum (3)",
    tabOrg: "Organisasi & lab (4)",
    expandLabel: "Rincian",
    collapseLabel: "Tutup",
    workItems: [
      {
        id: "eisd-practicum",
        role: "Assistant Web Application Development Practicum",
        org: "EISD Laboratory, Telkom University",
        period: "Sep 2026 s.d. ~Sep 2027 (masa tugas ±1 tahun)",
        scopeBadge: "Asistensi & penyusunan modul",
        hook: "Membimbing praktikum pengembangan aplikasi web serta menyusun modul terstruktur Git, kolaborasi tim, dan middleware.",
        bullets: [
          "Mendampingi sesi praktikum dan evaluasi kode mahasiswa pengembangan aplikasi web.",
          "Menulis modul pembelajaran terstruktur mengenai GitHub, Git branching, kolaborasi tim, dan middleware.",
        ],
        skills: ["laravel", "php", "git", "github"],
      },
      {
        id: "daspro-sql",
        role: "Assistant Database System",
        org: "DASPRO Laboratory, Telkom University",
        period: "Feb s.d. Mei 2026",
        scopeBadge: "4 kelas · termasuk 1 kelas internasional",
        hook: "Mengajar SQL relasional di 4 kelas praktikum (termasuk 1 kelas internasional) beserta evaluasi mingguan individu.",
        bullets: [
          "Membimbing praktik SQL di 4 kelas, termasuk 1 kelas pengantar bahasa Inggris (international class).",
          "Materi mencakup DDL/DML, join multi-tabel, subquery, stored procedure, dan trigger disertai umpan balik mingguan per praktikan.",
        ],
        skills: ["mysql", "sql"],
      },
      {
        id: "produktifkuy",
        role: "Program Management Intern",
        org: "Produktifkuy",
        period: "Jul s.d. Des 2025",
        scopeBadge: "Manajemen program & operasional",
        hook: "Mengelola lini masa, pelacak progres, dan koordinasi lintas tim untuk 3+ webinar bulanan dengan 100+ peserta aktif per siklus.",
        bullets: [
          "Menyusun perencanaan program, jadwal eksekusi, pembagian tugas, pelacak progres, serta laporan pertanggungjawaban (LPJ).",
          "Berkoordinasi dengan tim editorial dan mitra eksternal dalam penyelenggaraan 3+ webinar/lokakarya per bulan (100+ peserta aktif per siklus).",
          "Merangkum evaluasi pasca-acara menjadi perbaikan operasional siklus berikutnya.",
        ],
        guardrailNote:
          "Batas ruang lingkup: Manajemen program dan operasional (bukan strategi produk perangkat lunak).",
        skills: ["jira", "slack"],
      },
    ],
    orgGroups: [
      {
        id: "motionlab",
        org: "Mobile Innovation Laboratory (MotionLab)",
        headlineRole: "5 tahapan kronologis terpisah",
        periodSummary: "Nov 2025 s.d. sekarang",
        hook: "Bertumbuh bertahap dari peserta study group, tugas pitch magang, Juara 1 MotionHack 5.0, anggota resmi, hingga staf PR.",
        separationNote:
          "Dicatat dalam lima tahap kronologis terpisah, tidak digabung menjadi satu masa kerja tunggal.",
        records: [
          {
            title: "01 · Digital Business Study Group",
            period: "Nov 2025 s.d. Jan 2026",
            status: "learning",
            statusLabel: "Kurikulum belajar",
            detail:
              "Mengikuti kurikulum terstruktur Digital Business & PM serta latihan alur kerja Jira, Slack, dan GitHub (OKR, BI, UAT, dan QA berstatus murni latihan pembelajaran).",
          },
          {
            title: "02 · Digital Business Internship (Major Assignment)",
            period: "13 s.d. 23 Feb 2026",
            status: "executed",
            statusLabel: "Tugas pitch",
            detail:
              "Menyampaikan pitch konsep produk & bisnis CareerCode.id berdurasi 15 menit (7m pemaparan + 8m tanya jawab).",
            anchorHref: "/id/work/careercode",
            anchorLabel: "Buka slide pitch CareerCode",
          },
          {
            title: "03 · MotionHack 5.0",
            period: "14 s.d. 17 Apr 2026",
            status: "executed",
            statusLabel: "Juara 1",
            detail:
              "Berkompetisi sebagai Digital Business dalam tim 4 orang dan meraih Juara 1 lewat prototipe ObatIn.",
            anchorHref: "/id/work/obatin",
            anchorLabel: "Buka studi ObatIn",
          },
          {
            title: "04 · Digital Business Member",
            period: "Sep 2026 s.d. sekarang",
            status: "executed",
            statusLabel: "Anggota aktif",
            detail: "Keanggotaan resmi divisi Digital Business.",
          },
          {
            title: "05 · Public Relations Staff",
            period: "Nov 2026 s.d. sekarang",
            status: "executed",
            statusLabel: "Staf aktif",
            detail:
              "Menjalankan Public Relations, Social Media Management, Content Production, Promotional Campaigns, dan Media Partnerships.",
            anchorHref: "/id/motionlab",
            anchorLabel: "Buka panggung MotionLab",
          },
        ],
      },
      {
        id: "eisd-hrd",
        org: "EISD Laboratory · Divisi Enabler (HRD)",
        headlineRole: "Staff of Enabler Division (HRD)",
        periodSummary: "Sep 2026 s.d. ~Sep 2027 · Bandung",
        hook: "Supervisi divisi telah berjalan; agenda kunjungan perusahaan dicatat terpisah sebagai rencana.",
        separationNote: "Tanggung jawab yang sudah terlaksana dan yang belum dimulai dipisahkan tegas.",
        records: [
          {
            title: "Supervisor (Pengawasan Divisi)",
            period: "Sep 2026 s.d. sekarang",
            status: "executed",
            statusLabel: "Terlaksana",
            detail: "Pengawasan operasional divisi dan pemantauan ketuntasan tugas anggota.",
          },
          {
            title: "Public Relations · Company Visit",
            period: "Terjadwal dalam masa kepengurusan",
            status: "planned",
            statusLabel: "Rencana · belum dimulai",
            detail: "Program kunjungan perusahaan yang belum berjalan; tidak pernah diklaim sebagai kegiatan selesai.",
          },
        ],
      },
      {
        id: "cci",
        org: "Central Computer Improvement (CCI)",
        headlineRole: "Staff of Research & Development (R&D)",
        periodSummary: "Jan 2026 (periode 1 tahun)",
        hook: "Pengembangan backend mitra eksternal pada proyek CMS Pelita Bahagia.",
        records: [
          {
            title: "Pengembangan Backend Mitra Eksternal",
            period: "Sep s.d. Nov 2026 (~1 bln pengerjaan aktif)",
            status: "executed",
            statusLabel: "Terlaksana",
            detail:
              "Backend Developer pada CMS Pelita Bahagia untuk Yayasan Pelita Bahagia Anak Nusantara bersama rekan Frontend dan Full-stack terpisah.",
            anchorHref: "/id/work/pelita-bahagia",
            anchorLabel: "Buka studi Pelita Bahagia",
          },
        ],
      },
      {
        id: "sre",
        org: "Society of Renewable Energy (SRE) Telkom University",
        headlineRole: "3 catatan kepengurusan & kepanitiaan terpisah",
        periodSummary: "Jul s.d. Nov 2025",
        hook: "Pengurus staf bidang berverifikasi TAK, staf sponsor SREssay, serta kontribusi LO dan dokumentasi 2025.",
        separationNote: "Dipisahkan menjadi tiga peran berbeda sesuai SK dan penugasan masing-masing.",
        records: [
          {
            title: "Pengurus, Staf Bidang (Organizational Staff)",
            period: "Sep s.d. Nov 2025",
            status: "executed",
            statusLabel: "Keanggotaan resmi TAK",
            detail:
              "Keanggotaan pengurus organisasi mahasiswa resmi (bukan relawan lepas), didukung pengajuan TAK disetujui 30 Nov 2025 (LPJ Pengurus 2024/2025).",
          },
          {
            title: "Sponsor Staff · Kepanitiaan SREssay",
            period: "Jul s.d. Nov 2025",
            status: "executed",
            statusLabel: "Peran kepanitiaan",
            detail:
              "Penugasan kepanitiaan terpisah; mengirimkan 5+ proposal kemitraan/sponsor serta mengelola komunikasi eksternal.",
          },
          {
            title: "Kontribusi Acara 2025 (Teach & Reach + SRE x Lab ESDM)",
            period: "2025",
            status: "executed",
            statusLabel: "LO & dokumentasi",
            detail:
              "Dokumentasi kegiatan dan koordinasi peserta sebagai Liaison Officer (LO) pada Teach & Reach SMK Negeri 4 Bandung serta SRE Tel-U x Laboratorium ESDM.",
          },
        ],
      },
    ],
  },
  aboutHome: {
    heading: "Rizky Ananda Herly",
    lead: "Mahasiswa S1 Sistem Informasi Telkom University.",
    body: "Logika backend, skema relasional, kelayakan bisnis produk, dan programmatic motion.",
    facts: [
      { value: "3", label: "Sistem tim terbangun" },
      { value: "Juara 1", label: "MotionHack 5.0" },
      { value: "4", label: "Kelas praktikum SQL" },
    ],
    cta: "Profil & rekam jejak lengkap",
    cvLabel: "Unduh CV (PDF)",
    cvNote: "Ringkasan CV · hubungi email untuk kebutuhan rekrutmen",
  },
  aboutPage: {
    title: "The Front Office",
    lead:
      "Mahasiswa S1 Sistem Informasi di Telkom University, Bandung. Bekerja melintasi backend Laravel, skema MySQL, bisnis digital, dan video terprogram.",
    paragraphs: [
      "Pendidikan di Fakultas Rekayasa Industri membentuk kebiasaan sederhana: petakan pemegang otoritas, mutasi setiap status data, dan ketahanan biaya dasar sebelum menulis kode controller.",
      "Di ruang praktikum DASPRO, EISD, MotionLab, serta CCI R&D, saya membimbing SQL dan alur Git sekaligus membangun sistem dan kampanye bersama desainer UI/UX serta programmer mobile.",
    ],
    educationTitle: "Pendidikan",
    educationSchool: "Telkom University",
    educationDegree: "S1 Sistem Informasi",
    educationLocation: "Bandung, Indonesia",
    stackTitle: "Perangkat teknologi & produksi terverifikasi",
    guardrailTitle: "Standar atribusi",
    guardrailBody:
      "Kontribusi pribadi selalu dipisahkan dari hasil tim. Angka prototipe UI, payment gateway yang batal dipakai, tugas konsep pitch, dan rencana kerja yang belum dimulai ditandai secara terbuka.",
  },
  caseLabels: {
    backToWork: "Kembali ke /work",
    role: "Peran terverifikasi",
    period: "Periode",
    teamBoundary: "Komposisi tim",
    myScope: "Kontribusi individu saya",
    teamScope: "Cakupan rekan setim",
    playPreview: "Putar video pratinjau",
    pausePreview: "Jeda video",
    verifiedLinks: "Tautan verifikasi publik",
    nextCase: "Catatan berikutnya",
    erdTitle: "Skema relasional anonim (direkonstruksi dari migrasi publik)",
    erdSubtitle: "Saring per domain operasional untuk memeriksa relasi kunci asing dan tabel audit",
  },
  footer: {
    prompt: "Terbuka untuk magang backend, sistem informasi, produk, atau creative-tech.",
    copyHint: "Klik untuk menyalin",
    copied: "Tersalin",
    backTop: "Kembali ke atas",
    colIndex: "Rute",
    colVerify: "Profil",
    colDirect: "Dokumen",
    cvPlaceholderLabel: "Curriculum Vitae (PDF)",
    colophon: "Next.js · GSAP · Lenis · OGL · Bandung, Indonesia",
  },
  cmdk: {
    placeholder: "Cari rute, studi kasus, reel MotionLab, atau aksi...",
    empty: "Tidak ada catatan yang cocok.",
    groupNavigate: "Rute halaman",
    groupCases: "Studi kasus",
    groupReels: "MotionLab reels",
    groupActions: "Tema, bahasa & aksi",
    switchLang: "Ganti bahasa ke English",
    switchThemeLight: "Ganti tema ke Kertas Terang",
    switchThemeDark: "Ganti tema ke Grafit Gelap",
    copyEmail: "Salin email (rizkyherly14@gmail.com)",
    openCv: "Buka Curriculum Vitae (PDF)",
  },
  notFound: {
    code: "404 · Catatan tidak ditemukan",
    title: "Rute ini tidak memiliki entri.",
    body: "Kembali ke beranda atau putar roda karya di /work.",
    cta: "Kembali ke beranda",
  },
};

export function getDictionary(lang: Lang): SiteDictionary {
  return lang === "id" ? ID : EN;
}

export function prefixPath(lang: Lang, path: string): string {
  if (path.startsWith("#")) return lang === "id" ? `/id${path}` : `/${path}`;
  if (lang === "en") return path;
  if (path === "/") return "/id";
  return `/id${path}`;
}
