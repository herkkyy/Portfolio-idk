# Portfolio v7 Finishing & Archival Architecture Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eliminate all header/footer collisions across laptop (`774px` height) and mobile viewports, replace the blue circle user cursor with S&B-style Dual Autonomous Assistant Cursors, separate `/` poster typography from Carter-style sub-route editorial typography, move `ParticlePortrait` to `/about` alongside 3D tilt-shine cards, and rebuild `/record` into a dedicated `100dvh` 7-Book 3D Archival Shelf with Nano Banana 3D cover emblems and a FLIP Paper-Extraction Flight into real `/record/[slug]` (`EN` & `ID`) sub-routes while keeping `/motionlab` untouched.

**Architecture:** We extend Next.js 16.4.6 App Router with 14 statically generated dossier pages (`/record/[slug]` and `/id/record/[slug]`) connected to `/record` through a portal-mounted FLIP paper-flight bridge (`dossierFlight.ts` + `DossierFlightLayer.tsx`) and a one-shot veil bypass (`skipNextVeilEnter()`). `Header.tsx` gains directional scroll-hide (`is-away`), top-edge hover peek, dynamic `swapLocalePath`, and a bottom-right Quick Utility Dock (`EN/ID · Theme · ⌘K`), while `StickyFooter` only engages `position: sticky` on viewports `>= 960×880`. `AssistantCursors.tsx` replaces `CustomCursor.tsx` with two autonomous WCAG-compliant Figma assistant cursors and zero user-pointer override.

**Tech Stack:** Next.js 16.4.6 (App Router, SSG, TypeScript), React 19, GSAP 3 (`ScrollTrigger`, `SplitText`), OGL (WebGL), Radix Dialog, Playwright (Chrome headless dual-device QA), Nano Banana (`image-generator` subagent for bespoke 3D cover emblems).

**Spec:** `docs/superpowers/specs/2026-12-13-v7-portfolio-finishing-design.md`

## Global Constraints

- **Next.js 16.4.6 Async Params:** Dynamic route `params` and `searchParams` are `Promise<...>` and MUST be awaited (`const { slug } = await params`).
- **Zero User-Cursor Override:** `#cursor` / `.sb-cursor` and all `data-cursor` user-cursor pill overrides MUST be removed; native OS pointer remains untouched everywhere.
- **Preserve `/motionlab` Video Stage:** Do NOT alter `MotionLabView.tsx`'s 4-card highlight-gated video layout, MP4 streaming, or `CinemaModal.tsx` playback controls (only strip obsolete `data-cursor` attributes if present and ensure top heading clears `.site-header`).
- **`antislop` & Impeccable Compliance:** Zero em/en dashes (`—` / `–`) in `src/`, zero `border-left >= 3px` side-tabs (`.agents/skills/impeccable/scripts/impeccable detect --json --changed` exits `0` with `0` warnings), WCAG AA contrast `>= 4.5:1` verified via `contrast-check.py`, tap targets `>= 44×44px`, and `prefers-reduced-motion` respected on every new motion.
- **Mobile 60fps Budget:** Keep `Lenis` bypassed on coarse pointers, `ScrollTrigger.config({ ignoreMobileResize: true })`, zero `backdrop-filter: blur()` over WebGL canvases on touch viewports, and `0px` horizontal overflow across `390×844`, `768×1024`, `1440×774`, and `1440×900`.

## Review Focus

1. **`774px`-tall Laptop Viewport Footer & Header Collision:** Scrolling to the bottom of `/` or `/id` and then scrolling up `15px` (revealing `.site-header`) on a `1440×774` viewport MUST leave `.sticky-foot__email` (`rizkyherly14@gmail.com`) completely unobstructed below `.site-header` (`emailRect.top >= headerRect.bottom`).
2. **Dynamic Locale Toggle on `/record/[slug]` and `/id/record/[slug]`:** Clicking `EN / ID` while on `/record/motionlab` MUST navigate to `/id/record/motionlab` (and back to `/record/motionlab`), never falling back to `/` or `/id`, while unknown slugs safely return `notFound()`.
3. **Direct Deep-Link & Reduced-Motion Visit to `/record/[slug]`:** Loading `/record/daspro-sql` directly in a fresh tab (with no active `dossierFlight` state) or under `prefers-reduced-motion: reduce` MUST render the dossier paper at `opacity: 1` immediately without waiting for a flight callback, and clicking `×` MUST navigate cleanly to `/record?focus=daspro-sql`.
4. **Veil Suppression During Paper Flight vs Normal Route Veil:** Navigating `/record` <-> `/record/[slug]` via book click or `×` MUST suppress `PaperVeil` (`skipNextVeilEnter()`) so the flying paper sheet is visible unobstructed, whereas navigating from `/record/[slug]` to `/work` or `/about` via the header MUST still run the normal `PaperVeil` transition.
5. **Quick Utility Dock Modal/Menu Conflict:** Opening `⌘K` Command Palette, Mobile Menu, or `CinemaModal` while `.site-header` is hidden (`is-away`) MUST hide/disable `.quick-dock` so floating corner controls never stack over open dialogs.

---

## File Structure

- **Modify:** `src/data/dossiers.ts` — Add `slug`, `emblemSrc`, `tabColor`, `excerptLines`, and helper `getDossierBySlug(lang, slug)` + `DOSSIER_SLUGS` constant (`7` verified slugs).
- **Create:** `public/media/dossiers/<slug>.png` (7 files: `motionlab.png`, `eisd-practicum.png`, `eisd-hrd.png`, `daspro-sql.png`, `cci.png`, `sre.png`, `produktifkuy.png`) — Bespoke studio-lit 3D symbolic cover emblems generated via `image-generator` (Nano Banana).
- **Modify:** `src/components/Header.tsx` — Scroll-direction auto-hide (`is-away`), top-edge hover reveal, `hud-strip` top-only collapse, dynamic `swapLocalePath` supporting `/record/[slug]` & `/work/[slug]`, removal of `.edge-files`, and addition of bottom-right `.quick-dock` (`EN/ID · Theme · ⌘K`).
- **Modify:** `src/components/AssistantCursors.tsx` (created) & delete `src/components/CustomCursor.tsx` + update `src/components/ClientOverlays.tsx` & `src/components/home/HeroBand.tsx` — Remove `#cursor.sb-cursor` user-cursor dot/pill completely; run Dual S&B Autonomous Assistant Cursors (`Herky · Sys` cobalt & `Herky · Lab` vermilion) + strip obsolete `data-cursor` attributes across views.
- **Modify:** `src/engine/transition.ts` & `src/engine/index.ts` — Export `skipNextVeilEnter()` so `/record` <-> `/record/[slug]` paper flights bypass `PaperVeil` cleanly for one navigation.
- **Create:** `src/components/record/dossierFlight.ts` & `src/components/record/DossierFlightLayer.tsx` — Shared FLIP paper-extraction flight state and portal overlay animating the extracted dossier sheet between `/record` and `/record/[slug]`.
- **Modify:** `src/components/record/OrgBooksStage.tsx`, `src/components/views/RecordView.tsx`, and replace `src/components/record/OrgBookReader.tsx` with `src/components/views/DossierPostView.tsx` — Dedicated `100dvh` 7-Book 3D stage on `/record` (bespoke 3D cover emblems, top folder index tab, hover cover-open + printed paper pull-out + radial halftone dot bloom, bottom compact index pill) and full Carter `/writing/[slug]` editorial page view (`DossierPostView.tsx`) with blurred 3D shelf backdrop, sticky left `TABLE OF CONTENTS` + SVG progress ring + sliding active highlight, floating `×` return button, animated `↗` links, and `InkSignature`.
- **Create:** `src/app/record/[slug]/page.tsx` & `src/app/id/record/[slug]/page.tsx`, and **Modify:** `src/app/sitemap.ts` & `src/components/CommandPalette.tsx` — SSG routes, localized metadata, sitemap entries, and `⌘K` dossier jump items.
- **Create:** `src/components/TiltShineCard.tsx` & **Modify:** `src/components/views/AboutView.tsx`, `src/components/views/WorkIndexView.tsx`, `src/components/views/CaseStudyView.tsx`, `src/components/views/PitchCaseView.tsx`, `src/app/globals.css`, `DESIGN.md` — Move `ParticlePortrait` to `/about` hero, add Carter 3D tilt-shine on `/about` cards, add directional underline + `.arrow-roll` on `/work*`, separate `/` S&B display font scale from sub-route Carter `--fs-100..500` editorial font scale, and lock `@media (min-width: 960px) and (min-height: 880px)` sticky footer threshold.

---

### Task 1: Dossier Slug Schema, Dynamic Locale Path Resolver, & Veil Flight Bypass

**Files:**
- Modify: `src/data/dossiers.ts`
- Modify: `src/engine/transition.ts`
- Modify: `src/engine/index.ts`
- Modify: `src/components/Header.tsx` (pure `swapLocalePath` export first)
- Test: `scratch/tests/task1_routing_and_dossiers.mjs` (in artifact scratch dir `/Users/rizkyherly/.gemini/antigravity/brain/fffa083f-d075-4ebf-8411-0da23a6a468c/scratch/tests/task1_routing_and_dossiers.mjs`)

**Interfaces:**
- Produces in `src/data/dossiers.ts`:
  - `export const DOSSIER_SLUGS = ["motionlab", "eisd-practicum", "eisd-hrd", "daspro-sql", "cci", "sre", "produktifkuy"] as const;`
  - `export type DossierSlug = (typeof DOSSIER_SLUGS)[number];`
  - Extended `ExperienceDossierBook` fields: `slug: DossierSlug`, `href: string`, `emblemSrc: string`, `tabAccent: string`, `excerptLines: [string, string, string]`.
  - `export function getDossierBySlug(lang: Lang, slug: string): ExperienceDossierBook | undefined`
- Produces in `src/components/Header.tsx`:
  - `export function swapLocalePath(pathname: string, target: Lang): string` supporting all static routes, `/work/<projectSlug>`, and `/record/<dossierSlug>` (`EN <-> ID`), falling back to `/` or `/id` for unknown paths.
- Produces in `src/engine/transition.ts` & re-exported in `src/engine/index.ts`:
  - `export function skipNextVeilEnter(): void` and `export function consumeSkipVeilEnter(): boolean`.

- [ ] **Step 1: Write the failing test `task1_routing_and_dossiers.mjs`**

Assert:
1. `DOSSIER_SLUGS` has length `7` and `getDossierBySlug("en", "motionlab")?.href === "/record/motionlab"` and `getDossierBySlug("id", "motionlab")?.href === "/id/record/motionlab"`.
2. `getDossierBySlug("en", "unknown-slug") === undefined`.
3. `swapLocalePath("/record/motionlab", "id") === "/id/record/motionlab"`, `swapLocalePath("/id/record/sre", "en") === "/record/sre"`, and `swapLocalePath("/record/bogus", "id") === "/id"`.
4. `skipNextVeilEnter()` causes the next `consumeSkipVeilEnter()` call to return `true` once and `false` on the subsequent call.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx /Users/rizkyherly/.gemini/antigravity/brain/fffa083f-d075-4ebf-8411-0da23a6a468c/scratch/tests/task1_routing_and_dossiers.mjs` (or Node TS loader)
Expected: FAIL (`DOSSIER_SLUGS` / `getDossierBySlug` / `skipNextVeilEnter` undefined, and `swapLocalePath("/record/motionlab", "id")` returns `"/id"`).

- [ ] **Step 3: Implement dossier slug helpers, `swapLocalePath` dynamic slug support, and `skipNextVeilEnter`**

Update `src/data/dossiers.ts`, `src/components/Header.tsx`, `src/engine/transition.ts`, and `src/engine/index.ts`.

- [ ] **Step 4: Run test and static typecheck to verify they pass**

Run: `node --experimental-strip-types /Users/rizkyherly/.gemini/antigravity/brain/fffa083f-d075-4ebf-8411-0da23a6a468c/scratch/tests/task1_routing_and_dossiers.mjs && npm run lint && npx tsc --noEmit`
Expected: PASS (`0` lint/type errors).

---

### Task 2: Smart Scroll-Hide Header, Bottom-Right Quick Utility Dock, & `774px`-Safe Sticky Footer

**Files:**
- Modify: `src/components/Header.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: `swapLocalePath` from Task 1, `useUi()` (`theme`, `toggleTheme`, `cmdkOpen`, `setCmdkOpen`).
- Produces:
  - `.site-header.is-away` (`translate: 0 -130%` when `scrollY > 88` and scrolling down with `deltaY > 6`, unless `menuOpen` or pointer `clientY <= 28`).
  - `.site-header.is-compact` (`hud-strip` collapsed when `scrollY > 40`).
  - `.quick-dock.is-visible` (`position: fixed; right: var(--gutter); bottom: 1.1rem; z-index: 93`) rendered when `.site-header` is `is-away` and `!menuOpen && !cmdkOpen && !activeReel`, containing `EN/ID` link, `Theme` toggle button, and `⌘K` button (all `>= 44px` touch target on coarse pointers).
  - Removal of `.edge-files` (`FILE::WORK` / `FILE::MOTIONLAB`).
  - `.sticky-foot` CSS updated so `position: sticky; bottom: 0` applies ONLY inside `@media (min-width: 960px) and (min-height: 880px)` (defaulting to `position: relative` on `<= 879px` height viewports including `774px` MacBooks!).

- [ ] **Step 1: Implement scroll-direction header state, Quick Utility Dock, `.edge-files` removal, and `880px` sticky footer height gate**

Update `src/components/Header.tsx` and `src/app/globals.css`. Also hide `.quick-dock` whenever `document.querySelector(".cinema-dialog, .cmdk-dialog")` or `menuOpen` is active.

- [ ] **Step 2: Verify lint, types, and contrast**

Run: `npm run lint && npx tsc --noEmit`
Expected: PASS (`0` errors).

---

### Task 3: Delete Blue Circle User Cursor & Build Dual S&B Assistant Cursors

**Files:**
- Create: `src/components/AssistantCursors.tsx`
- Delete: `src/components/CustomCursor.tsx`
- Modify: `src/components/ClientOverlays.tsx`
- Modify: `src/components/home/HeroBand.tsx`
- Modify: `src/components/StickyFooter.tsx`, `src/components/home/KineticSplitBand.tsx`, `src/components/home/SelectedWorkBand.tsx`, `src/components/home/ProcessBand.tsx`, `src/components/views/WorkIndexView.tsx`, `src/components/views/CaseStudyView.tsx`, `src/components/views/PitchCaseView.tsx`, `src/components/views/MotionLabView.tsx`, `src/components/views/AboutView.tsx` (remove obsolete `data-cursor` attributes)
- Modify: `src/app/globals.css` (remove `.sb-cursor*` rules; refine `.sb-ghost*` dual-cursor styles)

**Interfaces:**
- Produces: `export function AssistantCursors(): JSX.Element | null` mounted in `ClientOverlays.tsx`.
  - Cursor 0 (`Herky · Sys`): arrow + badge `#2541ff` (`#ffffff` text, `6.40:1` AA), home rest anchor `[0.06, 0.80]`.
  - Cursor 1 (`Herky · Lab`): arrow `#ff5b2e` + darkened badge `#b8320e` (`#ffffff` text, `>= 5.3:1` AA per S&B's `qa()` luminance clamp), home rest anchor `[0.90, 0.24]`.
  - Route-aware choreography across `/`, `/work`, `/work/careercode`, `/work/[slug]`, `/motionlab` (gentle peripheral entrance hint only, retreating offscreen so videos stay clean), `/record`, `/record/[slug]`, and `/about`; compact single `.sb-ghosts__note` bottom toast on mobile (`<= 760px`).
  - Zero `#cursor` DOM element anywhere in the app.

- [ ] **Step 1: Verify WCAG contrast of `#ffffff` on `#2541ff` and `#b8320e`**

Run: `python3 .agents/skills/antislop-human/contrast-check.py "#ffffff" "#2541ff" && python3 .agents/skills/antislop-human/contrast-check.py "#ffffff" "#b8320e"`
Expected: Both PASS normal text (`>= 4.5:1`).

- [ ] **Step 2: Create `AssistantCursors.tsx`, delete `CustomCursor.tsx`, remove `data-cursor` & `.sb-cursor`, and harmonize `HeroBand.tsx`**

Ensure `HeroBand.tsx` keeps its draggable `[data-handle]` 4-corner elastic artboard handles (enhancing handle hit-size to `24×24px` invisible hit halo around the `10×10px` visual square so dragging feels effortless!) while letting `AssistantCursors.tsx` own the persistent S&B assistant cursors cleanly.

- [ ] **Step 3: Verify zero `#cursor` or `CustomCursor` references remain and lint/typecheck pass**

Run: `! grep -rn "CustomCursor\|sb-cursor\|data-cursor" src/ && npm run lint && npx tsc --noEmit`
Expected: PASS (`0` matches, `0` errors).

---

### Task 4: Generate 7 Bespoke 3D Cover Emblems (Nano Banana) & Build `/record` `100dvh` 3D Stage + `/record/[slug]` Paper-Extraction Flight

**Files:**
- Create: `public/media/dossiers/motionlab.png`, `eisd-practicum.png`, `eisd-hrd.png`, `daspro-sql.png`, `cci.png`, `sre.png`, `produktifkuy.png` (via `image-generator` subagent)
- Create: `src/components/record/dossierFlight.ts`
- Create: `src/components/record/DossierFlightLayer.tsx`
- Create: `src/components/views/DossierPostView.tsx`
- Delete: `src/components/record/OrgBookReader.tsx`
- Modify: `src/components/record/OrgBooksStage.tsx`
- Modify: `src/components/views/RecordView.tsx`
- Modify: `src/components/ClientOverlays.tsx` (mount `DossierFlightLayer`)
- Create: `src/app/record/[slug]/page.tsx`
- Create: `src/app/id/record/[slug]/page.tsx`
- Modify: `src/app/sitemap.ts`
- Modify: `src/components/CommandPalette.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: `DOSSIER_SLUGS`, `getExperienceDossierBooks`, `getDossierBySlug`, `getDossierUiLabels` from `src/data/dossiers.ts`; `skipNextVeilEnter` from `src/engine`.
- Produces:
  - `startDossierFlightOut(payload: { slug: DossierSlug; fromRect: DOMRect; num: string; title: string; tldr: string }): void`
  - `startDossierFlightBack(payload: { slug: DossierSlug; fromRect: DOMRect; num: string; title: string; tldr: string }): void`
  - `DossierFlightLayer`: fixed portal (`z-index: 155`) that animates the extracted paper sheet from `fromRect` to `[data-dossier-paper]`'s rect on `/record/[slug]` (`0.52s expo.out`), or back to `[data-book-sheet="<slug>"]` on `/record` (`0.46s expo.inOut`), with automatic `900ms` safety cleanup so `[data-dossier-paper]` can never get stuck at `opacity: 0`.
  - `RecordView`: `100dvh` dedicated 3D Archival Shelf stage (no `ParticlePortrait` on `/record`!), featuring:
    - Carter's `yaw` / `fScale: 1.14` / neighbor `push` shelf physics + mouse drag / wheel / touch swipe / keyboard `ArrowLeft`/`ArrowRight`/`Enter`,
    - Bespoke 3D cover emblem centered on each cover (`next/image`), top colored index tab, rounded right corners, and semicircular right-edge die-cut notch,
    - Hover/focus state: radial halftone dot bloom behind the active book, front cover hinged open `-26deg`, and real printed inner paper sheet (`TL;DR` + chapter preview lines) sliding out `+48px` to the right!
    - Clicking the active book pulls the paper sheet out further (`80ms` lead), calls `skipNextVeilEnter()` + `startDossierFlightOut(...)`, and navigates to `/record/[slug]` (or `/id/record/[slug]`).
    - Compact bottom bar: category filter pills (`All 07` · `Work 03` · `Org 04`), numbered volume switcher (`N°01..N°07`), and a collapsible `Archival Index (07)` drawer for instant 1-click keyboard/recruiter table access.
  - `DossierPostView`: Carter `/writing/[slug]` layout with blurred 3D books backdrop, centered `[data-dossier-paper]` sheet, floating top-right `×` close button (triggering `startDossierFlightBack` -> `/record?focus=<slug>`), sticky left `TABLE OF CONTENTS` card with circular SVG reading-progress ring & sliding active pill (plus collapsible sticky mobile bar), verified chapters & status chips, artifact gallery, `.arrow-roll` `↗` proof links, `InkSignature`, and `Prev / Next Dossier` links.

- [ ] **Step 1: Generate the 7 bespoke 3D symbolic cover emblems via `image-generator` subagent**

Save clean square studio-lit 3D emblems to `public/media/dossiers/<slug>.png` (optimized dimensions/size so total asset weight stays light and mobile GPU memory stays tiny).

- [ ] **Step 2: Build `dossierFlight.ts`, `DossierFlightLayer.tsx`, `DossierPostView.tsx`, upgraded `OrgBooksStage.tsx` & `RecordView.tsx`, and delete `OrgBookReader.tsx`**

Wire `[data-dossier-paper]` and `[data-book-sheet]` FLIP flight handoff + direct-visit fallback (`opacity: 1` immediately when no flight is active).

- [ ] **Step 3: Create SSG App Router pages `src/app/record/[slug]/page.tsx` & `src/app/id/record/[slug]/page.tsx`, and update `sitemap.ts` & `CommandPalette.tsx`**

Await `params: Promise<{ slug: string }>`, validate via `getDossierBySlug`, call `notFound()` on invalid slugs, export `generateStaticParams()` for all 7 slugs, and export localized `generateMetadata()`.

- [ ] **Step 4: Run `npm run lint && npx tsc --noEmit` to verify all 14 new SSG routes typecheck cleanly**

Run: `npm run lint && npx tsc --noEmit`
Expected: PASS (`0` errors).

---

### Task 5: Relocate `ParticlePortrait` to `/about`, Add Carter 3D `TiltShineCard`, & Apply Dual-Reference Typography + Sub-Route Micro-Motions

**Files:**
- Create: `src/components/TiltShineCard.tsx`
- Modify: `src/components/views/AboutView.tsx`
- Modify: `src/components/views/CaseStudyView.tsx`
- Modify: `src/components/views/WorkIndexView.tsx`
- Modify: `src/components/views/PitchCaseView.tsx`
- Modify: `src/app/globals.css`
- Modify: `DESIGN.md`

**Interfaces:**
- Consumes: `ParticlePortrait` from `src/components/record/ParticlePortrait.tsx`, `InkSignature` from `src/components/record/InkSignature.tsx`.
- Produces:
  - `TiltShineCard`: client wrapper applying smooth `±5.5deg` 3D tilt (`perspective(1100px) rotateX(...) rotateY(...)`) and cursor-tracked radial specular sheen (`--shine-x`, `--shine-y`, `--shine-alpha`) on fine pointers (disabled on `isTouch()` / `prefersReducedMotion()`).
  - `AboutView`: opens with `<ParticlePortrait />` (matching `sbwebdesign.ch/about`), followed by `<TiltShineCard>`-wrapped `.postcard` & `.telemetry-card` (matching `carterogunsola.com/about`), prose + attribution guardrail + `<InkSignature />`, and `[data-stack-field]` spring-repelled stack groups.
  - Dual-Reference Typography & Micro-Motions in `src/app/globals.css`:
    - `/` (Home): retains bold S&B poster display scale (`clamp(2.6rem, 7.2vw, 6.4rem)` / `--t-xl`) + enlarged `24px` hit target on `.build-handle` corner handles.
    - Sub-routes (`.record-stage`, `.dossier-post`, `.about-office`, `.case-article`, `.pitch-page`, `.work-grid-stage`, and `.major-title` top clearance only — keeping `.major-rows` & `CinemaModal` untouched!): Carter `--fs-100..500` calm editorial scale (`28-38px` page titles, `20px` chapter headings, `15.5px` body prose, `11.5px` tracked mono), directional hover underlines (`.u-link`), and `.arrow-roll` diagonal `↗` transitions on case/external links.
  - Updated `DESIGN.md` (v7).

- [ ] **Step 1: Create `TiltShineCard.tsx` and upgrade `AboutView.tsx` with `ParticlePortrait` + `TiltShineCard`**

Ensure `AboutView` remains fast by dynamically loading `ParticlePortrait` (`ssr: false`) with eager static portrait fallback for LCP.

- [ ] **Step 2: Apply Carter sub-route editorial font scale, directional underlines, `.arrow-roll` links on `CaseStudyView` / `PitchCaseView`, and update `DESIGN.md`**

Verify zero `border-left >= 3px` side-tabs and zero em/en dashes.

- [ ] **Step 3: Run static gates (`eslint`, `tsc`, dash check, `contrast-check.py`, `impeccable detect`, and `next build`)**

Run: `npm run lint && npx tsc --noEmit && ! grep -rn "[—–]" src/ && .agents/skills/impeccable/scripts/impeccable detect --json --changed && npm run build`
Expected: PASS (`38/38` routes built — including all 14 `/record/[slug]` & `/id/record/[slug]` SSG pages — with `0` warnings and `0` errors).

---

### Task 6: Comprehensive Multi-Viewport Playwright Verification (`1440×900`, `1440×774` Laptop, `768×1024` Tablet, `390×844` Touch Mobile)

**Files:**
- Create (in scratch): `/Users/rizkyherly/.gemini/antigravity/brain/fffa083f-d075-4ebf-8411-0da23a6a468c/scratch/qa_v7_superpowers.mjs`

**Interfaces:**
- Exercises all 5 `Review Focus` failure modes plus visual screenshots across all routes (`EN` & `ID`, Dark & Light themes).

- [ ] **Step 1: Write and run `qa_v7_superpowers.mjs` against `npx next start`**

Verify programmatically and capture screenshots for visual inspection:
1. **`1440×774` Laptop Height Test (Review Focus #1):** Scroll down -> assert `.site-header.is-away` (`headerRect.bottom <= 0`) & `.quick-dock.is-visible` is `true`; scroll to bottom footer, then scroll up `20px` -> assert `.site-header` reveals AND `emailRect.top >= headerRect.bottom` (`0px` overlap on `rizkyherly14@gmail.com`!).
2. **Zero Blue User Cursor & Active Dual Assistant Cursors:** Assert `document.getElementById("cursor") === null` and `document.querySelectorAll(".sb-ghost").length === 2`.
3. **`/record` -> `/record/motionlab` Paper-Extraction Flight & Locale Swap (Review Focus #2, #3, #4):**
   - Assert `/record` has `7` `.book-3d` items, `0` `.particle-portrait` elements, and `7` loaded 3D cover emblem images (`naturalWidth > 0`).
   - Hover book `N°01` -> assert inner paper sheet pulls out & halftone aura activates.
   - Click book `N°01` -> assert URL changes to `/record/motionlab`, `PaperVeil` did NOT cover the screen during flight, and `[data-dossier-paper]` settles at `opacity: "1"`.
   - Click `EN / ID` on `/record/motionlab` -> assert URL becomes `/id/record/motionlab` (NOT `/id`!).
   - Load `/record/daspro-sql` directly in a fresh context -> assert `[data-dossier-paper]` renders immediately at `opacity: "1"` with `InkSignature` painted; click `×` -> assert return to `/record`.
4. **`/about` Upgrade:** Assert `ParticlePortrait` is `is-gl-ready` on `/about`, `TiltShineCard` updates tilt CSS vars on pointer move, and Light/Dark theme switch passes without error.
5. **`/motionlab` Preserved & Modal Conflict Check (Review Focus #5):** Assert `playingAtRest === 0`, highlighted card plays (`playingIndices: [2]`), opening `CinemaModal` hides `.quick-dock`, and `modalBtnAlign.topDiff === 0`.
6. **Mobile `390×844` Touch & Tablet `768×1024`:** Assert `measuredFps >= 55`, `lenisBypassedOnTouch === true`, `0px` horizontal overflow across `/`, `/work`, `/work/careercode`, `/motionlab`, `/record`, `/record/motionlab`, `/about`, and `0` `console.error` / `pageerror` / HTTP `>= 400` responses (plus `/hybridaction/zybTrackerStatisticsAction?__callback__=__cb_test` returns valid JSONP `200`).

- [ ] **Step 2: Visually inspect every generated desktop, `774px`-laptop, and mobile screenshot via `read_file` before claiming completion (`verification-before-completion`)**

Expected: Every screenshot verified clean with zero overlaps, balanced Carter/S&B typography, crisp 3D cover emblems, and zero console/network errors.
