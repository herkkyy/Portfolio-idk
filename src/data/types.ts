export type Lang = "en" | "id";

export type BrandKey =
  | "laravel"
  | "php"
  | "mysql"
  | "livewire"
  | "tailwind"
  | "flutter"
  | "dart"
  | "git"
  | "github"
  | "jira"
  | "slack"
  | "capcut"
  | "remotion"
  | "claude"
  | "nextjs"
  | "react"
  | "typescript"
  | "gsap"
  | "vite"
  | "figma"
  | "midtrans"
  | "sql";

export interface ExternalLink {
  label: string;
  href: string;
  kind?: "repo" | "live" | "reel" | "doc";
}

export interface ProjectCase {
  index: "01" | "02" | "03";
  slug: "obatin" | "warehouse-track" | "pelita-bahagia";
  title: string;
  subtitle: string;
  period: string;
  yearShort: string;
  contextTag: string;
  badge?: string;
  role: string;
  cardTags: [string, string];
  cardLine: string;
  emblemBrand: BrandKey;
  teamBoundary: string;
  hook: string;
  summary: string;
  poster: string;
  video: string;
  videoDuration: string;
  mediaLabel: string;
  mediaDisclaimer: string;
  stack: { key?: BrandKey; name: string }[];
  myScope: string[];
  teamScope: string[];
  chapters: {
    problem: { heading: string; body: string[]; highlights: { label: string; value: string }[] };
    architecture: { heading: string; body: string[]; hasWmsErd?: boolean };
    craft: { heading: string; body: string[]; callout?: string };
    outcome: { heading: string; body: string[] };
  };
  links: ExternalLink[];
}

export interface PitchSlideItem {
  src: string;
  title: string;
  caption: string;
  width: number;
  height: number;
  pillarTitle: string;
  pillarDetail: string;
  statIndices: [number, number];
}

export interface PitchSpotlight {
  id: "careercode";
  title: string;
  badge: string;
  yearShort: string;
  cardTags: [string, string];
  cardLine: string;
  openPitchLabel: string;
  period: string;
  format: string;
  hook: string;
  summary: string;
  disclaimer: string;
  stats: { value: string; label: string; note: string }[];
  pillars: { title: string; detail: string }[];
  slides: PitchSlideItem[];
  deckCaption: string;
}

export interface MotionReel {
  id: string;
  title: string;
  campaign: string;
  duration: string;
  aspect: "16:9" | "9:16";
  resolution: string;
  audio: boolean;
  audioLabel: string;
  poster: string;
  video: string;
  hook: string;
  detail: string;
  reelUrl?: string;
}

export interface ProductionTool {
  key: BrandKey;
  name: string;
  classification: string;
  detail: string;
}

export interface WorkExperienceItem {
  id: string;
  role: string;
  org: string;
  period: string;
  scopeBadge: string;
  hook: string;
  bullets: string[];
  guardrailNote?: string;
  skills: BrandKey[];
}

export interface OrgSubRecord {
  title: string;
  period: string;
  status?: "executed" | "planned" | "learning";
  statusLabel?: string;
  detail: string;
  anchorHref?: string;
  anchorLabel?: string;
}

export interface OrganizationGroup {
  id: string;
  org: string;
  headlineRole: string;
  periodSummary: string;
  hook: string;
  separationNote?: string;
  records: OrgSubRecord[];
}

export interface PrincipleItem {
  num: "01" | "02" | "03";
  title: string;
  summary: string;
  proofLabel: string;
  href: string;
}

export interface ProcessStage {
  num: "01" | "02" | "03" | "04" | "05";
  title: string;
  detail: string;
  artifact: string;
}

export interface DecideStage {
  label: string;
  field: "size" | "weight" | "spacing" | "colour" | "detail";
  say: string;
}

export interface SiteDictionary {
  lang: Lang;
  htmlLang: "en" | "id";
  localeSwitchLabel: string;
  localeSwitchHref: string;
  meta: {
    title: string;
    description: string;
    workTitle: string;
    workDescription: string;
    pitchTitle: string;
    pitchDescription: string;
    motionlabTitle: string;
    motionlabDescription: string;
    recordTitle: string;
    recordDescription: string;
    aboutTitle: string;
    aboutDescription: string;
  };
  hud: {
    city: string;
    status: string;
    affiliation: string;
  };
  nav: {
    home: string;
    work: string;
    pitch: string;
    motionlab: string;
    ledger: string;
    about: string;
    menu: string;
    close: string;
    cmdk: string;
    skip: string;
    themeLight: string;
    themeDark: string;
  };
  hero: {
    fullName: string;
    roleLine: string;
    universityLine: string;
    statement: string;
    accentPhrase: string;
    primaryCta: string;
    secondaryCta: string;
    scrollHint: string;
    ghostSayType: string;
    ghostSayColor: string;
    ghostSayDone: string;
    ghostSayDrag: string;
  };
  decide: {
    eyebrow: string;
    stepWord: string;
    rawLabel: string;
    boardName: string;
    textLead: string;
    textKey: string;
    stages: DecideStage[];
    fields: {
      font: string;
      size: string;
      weight: string;
      tracking: string;
      leading: string;
      accent: string;
      underline: string;
      off: string;
    };
  };
  split: {
    wordA: string;
    wordB: string;
    heading: string;
    lede: string;
  };
  outro: {
    marquee: string;
    ctaTop: string;
    ctaBottom: string;
  };
  workView: {
    wheelLabel: string;
    gridLabel: string;
    listLabel: string;
    openCase: string;
    openPitch: string;
    allWorkCta: string;
    wheelHint: string;
  };
  principlesHeading: string;
  principlesMeta: string;
  principles: PrincipleItem[];
  workHeading: string;
  workMeta: string;
  workColumns: { index: string; project: string; role: string; stack: string; action: string };
  projects: ProjectCase[];
  processHeading: string;
  processSub: string;
  processStages: ProcessStage[];
  pitch: PitchSpotlight;
  motionlab: {
    heading: string;
    roleLine: string;
    scopeSummary: string;
    posterRuleNote: string;
    toolsHeading: string;
    tools: ProductionTool[];
    reels: MotionReel[];
    playLabel: string;
    silentTag: string;
    audioTag: string;
    igLinkLabel: string;
  };
  ledger: {
    heading: string;
    meta: string;
    tabWork: string;
    tabOrg: string;
    expandLabel: string;
    collapseLabel: string;
    workItems: WorkExperienceItem[];
    orgGroups: OrganizationGroup[];
  };
  aboutHome: {
    heading: string;
    lead: string;
    body: string;
    facts: { value: string; label: string }[];
    cta: string;
    cvLabel: string;
    cvNote: string;
  };
  aboutPage: {
    title: string;
    lead: string;
    paragraphs: string[];
    educationTitle: string;
    educationSchool: string;
    educationDegree: string;
    educationLocation: string;
    stackTitle: string;
    guardrailTitle: string;
    guardrailBody: string;
  };
  caseLabels: {
    backToWork: string;
    role: string;
    period: string;
    teamBoundary: string;
    myScope: string;
    teamScope: string;
    playPreview: string;
    pausePreview: string;
    verifiedLinks: string;
    nextCase: string;
    erdTitle: string;
    erdSubtitle: string;
  };
  footer: {
    prompt: string;
    copyHint: string;
    copied: string;
    backTop: string;
    colIndex: string;
    colVerify: string;
    colDirect: string;
    cvPlaceholderLabel: string;
    colophon: string;
  };
  cmdk: {
    placeholder: string;
    empty: string;
    groupNavigate: string;
    groupCases: string;
    groupReels: string;
    groupActions: string;
    switchLang: string;
    switchThemeLight: string;
    switchThemeDark: string;
    copyEmail: string;
    openCv: string;
  };
  notFound: {
    code: string;
    title: string;
    body: string;
    cta: string;
  };
}
