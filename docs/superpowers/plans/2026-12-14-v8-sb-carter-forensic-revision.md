# Portfolio v8 Forensic Revision Implementation Plan (`sbwebdesign.ch` × `carterogunsola.com`)

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` (or `superpowers:subagent-driven-development`) to implement this plan task-by-task with `superpowers:test-driven-development` and `superpowers:verification-before-completion`.

**Goal:** Implement the exact typographic, visual, structural, and motion craft audited live in Chrome GUI from `https://sbwebdesign.ch/` (Home `/` from Hero to clean Footer + support cursors) and `https://carterogunsola.com/writing` (ultra-clean `/record` 3D book shelf, connected 2-stage paper dive/rise/refile transition, single-sheet unboxed `/record/[slug]` editorial layout, unhurried climbing boot preloader + `1.18s/1.08s` Z-receding `PaperVeil`, and smooth `⌘K` Command Palette).

**Architecture:**
- **Typography & Tokens (`src/app/fonts.ts`, `src/app/globals.css`):** Replace `Mona_Sans`/`Martian_Mono` with Google Fonts variable `Bricolage_Grotesque` (`opsz`, `wdth`, `wght`) and `JetBrains_Mono`; update brand tokens to S&B electric cobalt `#3a1fff`, vermilion `#ff5b2e`, warm paper `#f3f0e7`, and ink `#121212` (preserving Dark/Light theme toggle).
- **Unhurried Veil & `⌘K` Engine (`src/components/PaperVeil.tsx`, `src/engine/loader.ts`, `src/engine/transition.ts`, `src/components/CommandPalette.tsx`):** Single-strip 11-cell climbing boot odometer (`0 -> 100` rising along the right edge + `1.28s expo.inOut` torn-paper lift); sub-route `1.18s expo.inOut` upward cover with outgoing `.page-sheet` `scale(0.965) translateY(10px)` Z-recession + `.site-header.is-veil-nav` (`z-index: 130` above veil) + `1.08s expo.inOut` upward uncover + 8Hz quantized torn-pulp shimmer; `CommandPalette` animated scrim/panel settle + sliding `.cmdk-hl` active highlight pill + `<kbd>` footer bar.
- **S&B Homepage (`/`) & Clean Footer (`HeroBand.tsx`, `FluidWordmark.tsx`, `DecideBand.tsx`, `KineticSplitBand.tsx`, `SelectedWorkBand.tsx`, `ProcessBand.tsx`, `StickyFooter.tsx`, `AssistantCursors.tsx`):** Full-bleed borderless Hero with `#3a1fff` + `#ff5b2e` extruded fluid-smear wordmark, temporary intro `# Hero · Desktop` frame & gap ruler, hover-proximity `1.5px solid #3a1fff` selection box with bottom-centered `Bricolage · <px>` pill, `#1c1c1c` dotted Manifest workspace with light `#ffffff -> #f3f0e7` artboard & `260px` `#2a2a2a` `T Manifest` inspector, `Bricolage 800` × `JetBrains Mono 600` split collision, `✦` marquee + `1:1` circular CTA wrapped by concentric `46px` `#3a1fff` 360° loop (no `"Pause ticker"` button), `[data-ghosts-stay]` cursor presence zone, and clean S&B Footer (`© 2026 Rizky Ananda Herly` with **zero** `"Next.js · GSAP · Lenis · OGL..."` colophon + taller masked `CodeHandsCanvas`).
- **Carter `/record` & `/record/[slug]` (`OrgBooksStage.tsx`, `DossierFlightLayer.tsx`, `DossierPostView.tsx`, `dossierRelay.ts`):** Strip top filter bar & bulky bottom HUD card from `/record`, leaving only Header, 7 frameless-emblem 3D books (`fScale: 1.15`, `68°` drawer yaw, ground contact shadow, `+85px` horizontal excerpt slip pull-out on hover), and a minimal bottom-center `(i)` info tooltip button. Connect `/record <-> /record/[slug]` via Carter's 2-stage sheet relay (open cover `-52deg` -> `0.30s power2.in` downward sheet dive -> route swap -> `0.88s expo.out` single-sheet upward rise + `0.38s` staggered TOC & `×`; reverse `×` drops sheet `0.48s power2.in` -> route swap -> `0.58s expo.out` upward sheet refile into book + cover-shut spring settle). Flatten `DossierPostView` into a single `816px` borderless `3px`-radius grained sheet with hairline `TL;DR`, unboxed continuous chapter headings/prose, and collapsible `[v]` left TOC card.

---

### Task 1: Upgrade Fonts (`Bricolage Grotesque` + `JetBrains Mono`) & S&B / Carter Core Tokens

**Files:**
- Modify: `src/app/fonts.ts`
- Modify: `src/app/globals.css`
- Modify: `src/data/site.ts` (remove tech-stack colophon usage / update font references from `"Mona Sans"` to `"Bricolage"`)

- [ ] **Step 1:** Configure `Bricolage_Grotesque` (`subsets: ["latin"]`, `axes: ["opsz", "wdth"]`, `variable: "--font-display"`) and `JetBrains_Mono` (`subsets: ["latin"]`, `variable: "--font-mono"`) in `src/app/fonts.ts`.
- [ ] **Step 2:** Update `:root`, `html[data-theme="dark"]`, and `html[data-theme="light"]` tokens in `src/app/globals.css` (`--cobalt: #3a1fff`, `--vermilion: #ff5b2e`, `--paper: #f3f0e7`, `--ink: #121212`, `font-variation-settings: "opsz" 14` on `body`, `"opsz" 96` on hero/footer giant wordmarks, paper grain `--sheet-tex` SVG data-URI layers).
- [ ] **Step 3:** Update `"Mona Sans"` strings in `HeroBand.tsx` / `DecideBand.tsx` / `site.ts` to `"Bricolage"` and verify `npm run lint && npx tsc --noEmit`.

---

### Task 2: Unhurried Climbing Boot Preloader, Z-Receding Sub-Route `PaperVeil`, & Smooth `⌘K` Command Palette

**Files:**
- Create: `src/engine/veilTiming.ts` (pure timing & climbing math tested via TDD)
- Modify: `src/components/PaperVeil.tsx`
- Modify: `src/engine/loader.ts`
- Modify: `src/engine/transition.ts`
- Modify: `src/components/Header.tsx` (elevate `.site-header.is-veil-nav` above `#veil` during route transitions)
- Modify: `src/components/CommandPalette.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1 (TDD):** Write failing test `scratch/tests/task2_v8_veil_timing.mjs` verifying climbing odometer Y-offset (`0% -> bottom`, `100% -> top`), first-visit stepped climb duration (`>= 2.4s` climb + `1.28s` lift) vs repeat-session fast lift, and sub-route `leave` (`1.18s`) / `enter` (`1.08s`) state transitions. Watch RED -> implement `veilTiming.ts` -> watch GREEN.
- [ ] **Step 2:** Upgrade `PaperVeil.tsx` & `loader.ts`:
  - 8Hz quantized time (`floor(uTime * 8.0) / 8.0`) in `PaperVeil` fragment shader for authentic stop-motion torn fiber shimmer + theme-aware archival paper stock (`#d8d6d0` in light mode, `#19191b` in dark mode).
  - Bottom-left `30×30px` `[H][R]` mark (`24px` inset) + bottom-right `96px` 11-cell vertical strip (`[0, 5, 9, 17, 27, 39, 52, 64, 78, 89, 100]`) executing Carter's 4 eased hops (`cubic-bezier(0.4, 0, 0.2, 1)`) with micro-rests while climbing up the right viewport edge, then shooting off the top during the `1.28s expo.inOut` veil lift.
- [ ] **Step 3:** Upgrade `transition.ts` & `Header.tsx`:
  - During `playLeave` (`1.18s expo.inOut`), set `document.documentElement.dataset.veilNav = "true"` (elevating `.site-header` to `z-index: 130` and forcing `translate: none` so the header stays cleanly visible above the rising paper curtain!), recede `.page-sheet` to `scale(0.965) translateY(10px)` (`cubic-bezier(0.58, 0, 0.38, 1)`) with a `0.50` dark recede scrim.
  - During `playEnter` (`1.08s expo.inOut`), lift bottom torn edge upward in the same vector, reset `.page-sheet` transform cleanly before reveal, fire `rh:veil-reveal` at `48%` (`uBot >= 0.48`) so `LogoOdometer` & split-text reveals overlap the lifting sheet, then clear `data-veil-nav`.
- [ ] **Step 4:** Upgrade `CommandPalette.tsx`:
  - Replace abrupt Radix unmount with animated `0.22s` backdrop scrim + `0.16s cubic-bezier(0.16, 1, 0.3, 1)` `+6px -> 0` panel settle (`0ms` instant panel when opened via keyboard `⌘K`, smooth `0.14s` close), add paper-grain `--sheet-tex` surface, top & bottom `16px` list fade masks, sliding active highlight pill (`.cmdk-hl`, `0.20s power3.out`), `.arrow-roll` item icons, and `<kbd>↑↓</kbd> Navigate · <kbd>↵</kbd> Select · <kbd>esc</kbd> Close` footer bar.
- [ ] **Step 5:** Run `npm run lint && npx tsc --noEmit`.

---

### Task 3: Authentic `sbwebdesign.ch` Homepage (`/`) Overhaul, Clean Footer & `[data-ghosts-stay]` Cursors

**Files:**
- Modify: `src/components/FluidWordmark.tsx`
- Modify: `src/components/home/HeroBand.tsx`
- Modify: `src/components/home/DecideBand.tsx`
- Modify: `src/components/home/KineticSplitBand.tsx`
- Modify: `src/components/home/SelectedWorkBand.tsx`
- Modify: `src/components/home/ProcessBand.tsx`
- Modify: `src/components/StickyFooter.tsx`
- Modify: `src/components/CodeHandsCanvas.tsx`
- Modify: `src/components/AssistantCursors.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1 (`FluidWordmark.tsx` + `HeroBand.tsx`):**
  - Upgrade Hero `FluidWordmark` shader to base `#3a1fff` electric cobalt with downstream velocity UV displacement + upstream trail sample producing S&B's **extruded `#ff5b2e` vermilion ink smear** behind displaced letters + automatic `6s` idle sine-wave sweep!
  - Restructure `HeroBand.tsx` to full-bleed borderless `100svh` 3-row layout (`auto 1fr auto`): top `JetBrains Mono 13px` uppercase kicker row, center giant `HERKY.` with temporary intro `# Hero · Desktop` `1px solid #3a1fff` outer frame & `#ff5b2e` vertical gap ruler (both turning off after the opening live build!), hover-proximity (`±40px`) `1.5px solid #3a1fff` selection box with `11×11px` white/blue corner handles and **bottom-centered `#3a1fff` `Bricolage · <px>` pill**, elastic drag-to-scale (`1.1s elastic.out(1, 0.45)` + custom event `rh:hero-handle-snap` triggering Cursor 1 quip), and bottom 2-line `Bricolage 700` statement (`#3a1fff` accent phrase + `7px` `#ff5b2e` hand-drawn underline `M4 12C70 6 120 19 180 19S265 8 296 12` redrawing on hover) + `Scroll ↓` nod indicator.
- [ ] **Step 2 (`DecideBand.tsx`, `KineticSplitBand.tsx`, `SelectedWorkBand.tsx`, `ProcessBand.tsx`):**
  - `DecideBand`: `#1c1c1c` + `22×22px` radial white-dot Figma workspace, `// HOW I THINK` (`// ` `#3a1fff`), `# Manifest Desktop · 1440` frame label, light `#ffffff -> #f3f0e7` artboard, `1.5px solid #3a1fff` selection box + bottom-centered `#3a1fff` dimension pill, `Bricolage` `opsz 12 -> 70` / `wght 400 -> 790` / `tracking 0% -> -5.0%` / `leading 150% -> 92%` / `#3a1fff` key + `#ff5b2e` underline, and `260px` `#2a2a2a` `T Manifest` property inspector.
  - `KineticSplitBand`: `Bricolage 800` `#3a1fff` Word A × `Bricolage 200` `×` × `JetBrains Mono 600` `#ff5b2e` Word B scrub collision + `46px` `#3a1fff` serpentine ribbon behind the 2-column profile/facts cards.
  - `SelectedWorkBand`: add subtle self-writing `#ff5b2e` cursive `"live!"` brush SVG accent behind heading, `#3a1fff` row shift/tint on hover, and `#3a1fff` bottom bridge ribbon into `#process`.
  - `ProcessBand` & Outro: full-bleed `#3a1fff` `Der Weg` section with pulsing `#f3f0e7` spline rider & expanding sonar dot rings; **remove `"Pause ticker"` button**; giant `Bricolage 800` marquee with `#3a1fff` `✦` star separator + horizontal scroll parallax; **`1:1` circular `#3a1fff -> #ff5b2e` CTA button** (`aspect-ratio: 1 / 1; border-radius: 50%`) wrapped concentrically by a dynamically computed `46px` `#3a1fff` 360° circular Bézier loop!
- [ ] **Step 3 (`StickyFooter.tsx`, `CodeHandsCanvas.tsx`, `AssistantCursors.tsx`):**
  - `StickyFooter`: **Remove `dict.footer.colophon` (`Next.js · GSAP · Lenis · OGL · Bandung, Indonesia`) completely!** Render top `WRITE ME` + large `Bricolage 600` `rizkyherly14@gmail.com` (`:hover -> #ff5b2e` + subtle copied pill) + rounded `Back to top ↑` pill, enlarged full-bleed `#3a1fff -> #f3f0e7` `CodeHandsCanvas` (`min-height: 220px` desktop with top gradient mask, compacting safely on `max-height: 879px` so `1440×774` zero-overlap holds), single horizontal 4-column bar (`ROUTES`, `SOCIAL` with `↗`, `DOCUMENTS`, and flush-right `© 2026 Rizky Ananda Herly`), and giant edge-to-edge outlined `HERKY.` fluid wordmark.
  - `AssistantCursors`: Enforce S&B's `[data-ghosts-stay]` presence rule on `/` (active with Lissajous idle drift on `#top` & `#decide` + 1 cameo on `#work`, gliding offscreen `is-away` across `KineticSplit`, `Der Weg`, `Outro`, and `Footer`!).
- [ ] **Step 4 (Mid-Point Build Gate):** Run `npm run lint && npx tsc --noEmit && npm run build` and confirm clean exit `0` before starting Task 4.

---

### Task 4: Ultra-Clean `/record` 3D Book Shelf, Connected 2-Stage Sheet Relay, & Single-Sheet Unboxed `/record/[slug]`

**Files:**
- Modify: `src/components/record/dossierFlight.ts`
- Modify: `src/components/record/DossierFlightLayer.tsx`
- Modify: `src/components/record/OrgBooksStage.tsx`
- Modify: `src/components/views/DossierPostView.tsx`
- Modify: `src/app/globals.css`
- Modify: `DESIGN.md`

- [ ] **Step 1 (TDD):** Update `scratch/tests/task4_flight_state.mjs` to test the 2-stage relay state (`phase: "dive" | "rise" | "drop" | "refile"`, `slug`, `returnedSlug` settle impulse handoff). Watch RED -> implement in `dossierFlight.ts` -> watch GREEN.
- [ ] **Step 2 (`OrgBooksStage.tsx` — Clean Carter `/writing` Stage):**
  - Remove the visible top filter bar and bulky bottom `.record-hud` card from the WebGL/3D stage (move flat archive list into an accessible `sr-only` / `prefers-reduced-motion` fallback; all 7 volumes remain 1-keystroke searchable in `⌘K`).
  - Fix `.books-stage__rack` to `position: absolute; inset: 0;` so books center identically at `50%` viewport height on every desktop, `774px` laptop, and `390×844` mobile screen!
  - Refine 3D book covers to match Carter's exact layout: `RECORD :: N°01` + `1px` top hairline rule, crisp editorial title, **frameless** 3D sculptural emblem directly on the matte cover (no inner rectangular border box!), bottom-left outlined `[ORG]`/`[WORK]` capsule, bottom-right period, top colored index tab, soft ground contact shadow ellipse beneath each book, `fScale: 1.15` center lift, and `68°` file-drawer yaw on neighbors.
  - Add Carter's **minimal bottom-center `(i)` circular info button** (`16×16px` `(i)` SVG inside `44×44px` hit target) below the focused book that reveals a clean floating tooltip (`Title` + `Period` + `Scope` + `Click book to open`) on hover/focus!
  - Hovering the focused book hinges cover open `-24deg`, shoves neighbor books `+72px` outward, blooms a subtle 45° halftone dot field behind the book, fans inner pages, and slides the **printed horizontal excerpt slip** (`N°01 / 01` + opening sentence + left-edge cover shadow) `+84px` out of the semicircular thumb notch.
  - Clicking the focused book swings cover wide open `-52deg` (`80ms` lead) and **dives the inner paper sheet downward (`y -> +68vh`, `0.28s power2.in`)**, calling `skipNextVeilEnter()` + `startDossierRelayIn(slug)` + `router.push(book.href)` mid-dive! And when returning (`?focus=<slug>` with active `refile` relay), the book starts open `-52deg`, refiles the inner paper sheet upward from below (`y: +62vh -> 0`, `0.56s expo.out`), and swings its cover shut with a physical spring settle!
- [ ] **Step 3 (`DossierPostView.tsx` & `DossierFlightLayer.tsx` — Single-Sheet Clean Editorial Page & Reverse Refile):**
  - Single centered tactile paper sheet (`max-width: 816px`, `border: none`, `border-radius: 3px`, `padding: clamp(1.8rem, 4.5vw, 3.8rem) clamp(1.4rem, 5.5vw, 5.1rem)`, `--sheet-tex` paper grain, subtle ambient shadow) over a static GPU-safe `0.45`-opacity blurred 3D books backdrop.
  - On arrival from `/record` (`relay === "in"`): `[data-dossier-paper]` **glides upward from `translateY(92vh)` to `0` over `0.86s expo.out`**, while `[data-dossier-toc]` and `[data-dossier-close]` stagger in at `0.36s` (`y: 28 -> 0, opacity: 0 -> 1, 0.52s expo.out`). Direct URL visits render immediately at `y: 0, opacity: 1`.
  - **Clean Continuous Single-Sheet Typography (Screenshot 9):** Masthead `RIZKY ANANDA HERLY :: RECORD` + `N°01` above `1px` hairline; `:: Period` + `38–46px` title; `TL;DR` bounded **only** by top & bottom `1px` hairlines (`background: transparent; border-radius: 0`); **all chapters (`<h2>`, status/period mono line, `<p>`, inline `.u-link` proof links, artifacts, credits, `InkSignature`) flow directly on the flat paper sheet with `border: 0; background: transparent` — ZERO boxed chapter cards!**
  - Sticky left `TABLE OF CONTENTS` card (`235px` wide, `6px` radius, `14×14px` circular SVG progress ring, **`[v]` collapse chevron button** toggling `grid-template-rows: 1fr <-> 0fr`, and sliding active highlight pill) + sticky right `44×44px` `×` closebox (`[data-dossier-close]`).
  - Clicking `×` (or `Escape`) drops TOC & `×` (`0.18s expo.out`), drops `[data-dossier-paper]` downward offscreen (`y -> +92vh`, `0.46s power2.in`), calls `skipNextVeilEnter()` + `startDossierRelayBack(book.slug)` + `router.push("/record?focus=" + book.slug)` so `/record` seamlessly catches and refiles the sheet upward into the open 3D book!
- [ ] **Step 4:** Update `DESIGN.md` to v8 and run `npm run lint && npx tsc --noEmit && ! grep -rn "[—–]" src/ && npm run build`.

---

### Task 5: Comprehensive Multi-Viewport Interactive Playwright QA (`1440×805`, `1440×774`, `768×1024`, `390×844`) & Visual Proof

**Files:**
- Modify: `/Users/rizkyherly/.gemini/antigravity/brain/fffa083f-d075-4ebf-8411-0da23a6a468c/scratch/qa_v8_forensic.mts`

- [ ] **Step 1:** Programmatically assert and capture visual screenshots across `1440×805`, `1440×774` (laptop height), `768×1024`, and `390×844` (touch mobile):
  1. `Bricolage Grotesque` & `JetBrains Mono` loaded (`document.fonts.check('800 48px "Bricolage Grotesque"')`), Hero full-bleed borderless at rest, hover-proximity `#3a1fff` selection box + bottom-centered `Bricolage · <px>` pill, corner-handle live scale + release quip, Manifest light artboard on `#1c1c1c` 22px dot grid, zero `"Pause ticker"` button, `1:1` circular Outro CTA + `#3a1fff` 360° loop, `[data-ghosts-stay]` cursors `is-away` in Footer, and **zero `"Next.js · GSAP · Lenis · OGL"` string anywhere in Footer DOM**!
  2. `1440×774` laptop scroll-down hides header + shows `.quick-dock`, and bottom footer + upward scroll keeps `emailRect.top >= headerRect.bottom` (`0px` overlap!).
  3. Boot preloader climbing odometer (`0 -> 100` rising along right edge) + sub-route `PaperVeil` (`1.18s` cover with `.page-sheet` Z-recede + `.site-header` visible above veil at `z-index: 130` + `1.08s` uncover) + `⌘K` open/close & sliding `.cmdk-hl` highlight pill!
  4. `/record` ultra-clean viewport (zero filter bar, zero bulky bottom HUD box, centered 3D books on both `1440×774` and `390×844`, minimal `(i)` tooltip, hover excerpt slip pull-out) + **live mid-transition screenshots** of Stage 1 downward sheet dive, Stage 3 `0.86s` upward reading sheet rise on `/record/motionlab` (clean unboxed single-sheet chapters + collapsible `[v]` TOC), and reverse `×` downward drop -> upward refile into Book `N°01`!
  5. `/motionlab` highlight-only video playback preserved (`playingAtRest === 0`, `playingIndices: [2]`), `60fps` mobile touch scroll, `0px` horizontal overflow across all routes, and `0` console/page/HTTP errors.
- [ ] **Step 2:** Visually inspect every captured screenshot via `read_file` and run Superpowers whole-branch code review before delivering final verification report.
