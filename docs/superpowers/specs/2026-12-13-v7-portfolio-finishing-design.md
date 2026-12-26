# Portfolio v7 Finishing & Archival Architecture Design Spec

**Date:** 2026-12-13  
**Project:** Rizky Ananda Herly ("Herky") Bilingual Portfolio (`EN` / `ID`)  
**Stack:** Next.js 16.4.6 (App Router, TypeScript), GSAP 3 + ScrollTrigger + SplitText, Lenis (desktop only), OGL (WebGL shaders), Radix Dialog.

---

## 1. Intent & Why

The v6 portfolio ships verified content and rich WebGL shaders (`PaperRippleCanvas`, `PaperVeil`, `CodeHandsCanvas`, `FluidWordmark`, `ParticlePortrait`), but real-world laptop testing (`774px` viewport height) and side-by-side comparison against the two primary references (`https://sbwebdesign.ch/` and `https://carterogunsola.com/`) exposed five finishing gaps:

1. **Header & Sticky Footer Collisions:** The fixed `.site-header` (`hud-strip` + `bar-row`, `~88px`) never hides on scroll-down, colliding with sub-route titles. On laptop viewports around `774px` tall, `.sticky-foot` (`~805px` tall) stays `position: sticky; bottom: 0` because the fallback media query only triggers at `max-height: 760px`, pushing `rizkyherly14@gmail.com` `-31px` under the fixed header.
2. **`/record` Architectural Mismatch with `carterogunsola.com/writing`:** Placing `ParticlePortrait` above the 3D books prevented `/record` from feeling like Carter's dedicated `100dvh` 3D archival folder stage, and opening books in an in-page modal lacked dedicated shareable sub-routes (`/record/[slug]`, `/id/record/[slug]`), bespoke 3D cover emblems, and the physical paper-extraction flight transition.
3. **Unwanted Blue Circle User Cursor:** Replacing/following the user's pointer with an `86px` blue circle (`#cursor.sb-cursor`) felt intrusive and heavy compared to `sbwebdesign.ch`, which keeps the user's native OS pointer and instead choreographs two autonomous Figma-style assistant cursors (`Nico` & `Julius`).
4. **Typography Scale Mismatch Across Routes:** Sub-routes (`/work*`, `/record*`, `/about`, `/motionlab`) used oversized poster headings (`56-72px`) meant only for `/` (Home), making subpages feel crowded compared to `carterogunsola.com`'s calm technical-editorial scale (`28-38px` titles, `20px` section heads, `15-16px` prose, `11-12px` tracked mono).
5. **Page-Specific Micro-Motions:** Micro-interactions must match each route's reference authentically (draggable artboard corner handles on `/` Hero, `ParticlePortrait` + 3D tilt-shine cards on `/about`, paper-pull + FLIP flight exclusively on `/record` <-> `/record/[slug]`, and directional underlines + arrow-rolls on `/work*`) while preserving `/motionlab`'s existing video screening stage untouched.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **Zero header collisions at any viewport (`360px` to `2560px` wide, `600px` to `1440px` tall):** Auto-hide `.bar-row` on scroll-down (`translate: 0 -130%`), collapse `hud-strip` once `scrollY > 40`, reveal `.bar-row` on scroll-up or top-edge pointer hover (`y <= 28px`), and expose a compact bottom-right **Quick Utility Dock** (`EN/ID · Theme · ⌘K`) whenever `.bar-row` is hidden (replacing the right-edge `FILE::` tabs).
- **Safe Sticky Footer Mathematics:** Only apply `position: sticky; bottom: 0` on viewports matching `(min-width: 960px) and (min-height: 880px)`; on shorter laptop/mobile viewports (`< 880px` tall, including `774px`), render `.sticky-foot` as `position: relative` with generous top clearance so header and `rizkyherly14@gmail.com` never overlap even on scroll-up.
- **Dedicated `100dvh` `/record` 3D Book/Folder Stage + Real Sub-Routes (`/record/[slug]`, `/id/record/[slug]`):**
  - Focus `/record` exclusively on the 7 verified Work & Organization 3D Die-Cut Dossier Books (`motionlab`, `eisd-practicum`, `eisd-hrd`, `daspro-sql`, `cci`, `sre`, `produktifkuy`).
  - Give each of the 7 covers its own **bespoke 3D cover emblem** (generated via Nano Banana `image-generator` / crisp transparent WebP/PNG emblems tailored to each division's domain, e.g., cinema lens/prism for MotionLab, Git branch node for EISD Web, HRD compass/shield for EISD Enabler, relational table cube for DASPRO SQL, server rack core for CCI R&D, renewable turbine leaf for SRE, workflow timeline block for Produktifkuy).
  - On hover/focus of a 3D book: crack the front cover open (`-26deg`), bloom a circular halftone dot aura behind the active book, and pull the printed inner dossier paper sheet (showing real `TL;DR` & chapter lines) partially out to the right (`+46px`).
  - On click / `Enter`: run a **Paper-Extraction Flight** where the pulled paper sheet detaches, flies forward, and expands smoothly into the real sub-route `/record/[slug]` (or `/id/record/[slug]`), which renders the centered editorial dossier paper over a softly blurred 3D book-shelf backdrop, sticky left `TABLE OF CONTENTS` with live SVG reading-progress ring (and sliding active pill), verified artifacts, animated `↗` proof links, fountain-pen `InkSignature`, and a floating `×` button beside the top-right edge of the sheet that flies back to `/record` (plus dynamic `swapLocalePath` support so `EN / ID` switches `/record/[slug]` <-> `/id/record/[slug]` in place).
- **Relocate `ParticlePortrait` to `/about`:** Move the WebGL `GL_POINTS` code-glyph portrait of Rizky Ananda Herly to the opening hero band of `/about` (matching `sbwebdesign.ch/about`), followed by Carter-inspired `3D Tilt + Specular Shine` (`data-tilt`, `data-tilt-shine`) on the Postcard & Telemetry Card, spring-repelled stack chips, and `InkSignature`.
- **Native User Pointer + Dual S&B Assistant Cursors:** Delete `#cursor.sb-cursor` and all `data-cursor` user-cursor pill overrides completely. Keep the user's native OS cursor, and upgrade `CustomCursor.tsx` (renamed/refactored into `AssistantCursors.tsx`) to run **two autonomous Figma-style assistant cursors** (`Herky · Sys` in `#2541ff` cobalt at `[0.07, 0.80]` and `Herky · Lab` in `#e0481d` WCAG-compliant vermilion at `[0.90, 0.24]`) that point at section landmarks, trigger micro-highlights, display concise bilingual speech bubbles (or a compact mobile bottom toast), and retreat offscreen when idle or when overlays open.
- **Dual-Reference Typography & Route-Specific Micro-Motions:**
  - `/` (Home): `sbwebdesign.ch` bold Swiss display scale + interactive draggable 4-corner Hero artboard handles (`data-handle` elastic spring snap-back) + directional ink underlines.
  - Sub-routes (`/work`, `/work/[slug]`, `/work/careercode`, `/record`, `/record/[slug]`, `/about`, and `/motionlab` header/title scale only): `carterogunsola.com` calm technical-editorial scale (`--t-sub-title: clamp(1.75rem, 1.35rem + 1.5vw, 2.5rem)`, `--t-sub-h2: clamp(1.15rem, 1.04rem + 0.45vw, 1.38rem)`, `--t-sub-body: 0.96875rem`, `--t-sub-mono: 0.72rem`), directional hover underlines (`[data-underline-link]`), and diagonal `.arrow-roll` icons on external/case links.
- **Preserve `/motionlab` Video Stage 100%:** Keep `/motionlab`'s 4-card highlight-gated video layout, posters, MP4 streaming, and `CinemaModal` audio screening room untouched in structure and playback logic.

### Non-Goals
- Changing the color theme palette (`Dark Charcoal` `#0f0f10` and `Light Paper` `#f6f4ef` with `#2541ff` cobalt and `#ff5b2e` vermilion remain locked).
- Inventing unverified work experience, metrics, testimonials, or fake documentation photos (`Dokumentasi kerja/` remains plug-and-play via `documentationMedia`).
- Altering `/motionlab` video cards, aspect ratios, or `CinemaModal` controls.

### Anti-Goals (Failure Even If Technically Working)
- Any custom dot, ring, or pill following the user's mouse cursor.
- Any "paper extraction" gimmick forced onto `/motionlab` or `/work` where it does not belong.
- Any overlap between `.site-header` and page headings or `rizkyherly14@gmail.com` at `774px` laptop height or `390×844` mobile height.
- Broken `EN / ID` toggle on `/record/[slug]` redirecting to `/` instead of `/id/record/[slug]`.
- Mobile frame drops (`< 55fps`), horizontal overflow (`> 0px`), or em/en dashes (`—` / `–`) anywhere in UI source.

---

## 3. Constraints
- **Next.js 16.4.6 App Router:** Dynamic route params (`params: Promise<{ slug: string }>`) must be awaited asynchronously per Next.js 16 conventions, with `generateStaticParams()` pre-rendering all 7 slugs for both `/record/[slug]` and `/id/record/[slug]` (`14` new SSG pages).
- **`antislop` & WCAG AA Rules:** Zero em/en dashes in `src/`, zero `border-left >= 3px` side-tabs (`impeccable detect` exit `0`), all text/tag contrast `>= 4.5:1` (`contrast-check.py`), tap targets `>= 44×44px`, and `prefers-reduced-motion` compliance across all animations.
- **Mobile 60fps Budget:** Keep `Lenis` bypassed on coarse pointers, `ScrollTrigger.config({ ignoreMobileResize: true })`, no `backdrop-filter: blur()` over WebGL canvases on touch devices, and cap touch WebGL DPR at `<= 1.25`.

---

## 4. Approaches Considered & Chosen Architecture

### Pillar A: Header Auto-Hide & Utility Access
1. **Chosen (A1 — Smart Scroll-Hide Header + Bottom-Right Quick Utility Dock + `880px` Sticky Footer Height Gate):** Collapses `hud-strip` after `40px`, hides `.bar-row` on scroll-down (`deltaY > 6`), reveals `.bar-row` on scroll-up (`deltaY < -6`) or top-edge hover (`clientY <= 28`), shows a compact bottom-right pill (`EN/ID · Theme · ⌘K`) while `.bar-row` is hidden, and disables `position: sticky` on `.sticky-foot` whenever viewport height `< 880px`. Eliminates 100% of header/email collisions while keeping theme & language 1 click away at every scroll depth.
2. *Rejected (A2 — Pure Auto-Hide Without Utility Dock):* Forces users to scroll up before switching language or theme mid-page.

### Pillar B: `/record` 3D Books, `/record/[slug]` Sub-Routes, & `ParticlePortrait`
1. **Chosen (B1 — Dedicated `100dvh` `/record` 3D Shelf + `/record/[slug]` SSG Sub-Routes with Paper-Extraction Flight + `ParticlePortrait` on `/about`):** Mirrors `carterogunsola.com/writing` -> `/writing/[slug]` and `sbwebdesign.ch/about` 1:1. Gives `/record` a focused full-viewport 3D stage with bespoke 3D cover emblems, hover paper-pull + halftone aura, and FLIP paper flight into `/record/[slug]`, while making `/about` open with Rizky's interactive `ParticlePortrait`.
2. *Rejected (B2 — Stacked Portrait + Modal on `/record`):* Crowds `/record`, lacks shareable per-division URLs, and misses Carter's route-level paper flight.

### Pillar C: Cursors, Typography, & Page-Specific Micro-Motions
1. **Chosen (C — Native Pointer + Dual S&B Assistant Cursors + Dual-Reference Font Scale + Authentic Per-Route Micro-Motions, `/motionlab` Untouched):** Removes `#cursor`, runs two WCAG-safe Figma assistant cursors (`Herky · Sys` & `Herky · Lab`), confines poster display font scale to `/`, applies Carter's `--fs-100..500` editorial scale to sub-routes, adds draggable Hero artboard handles on `/` and 3D tilt-shine on `/about`, and leaves `/motionlab` intact.

---

## 5. Exact Component & Route Architecture (Human Partner Decisions Locked)

1. **Routes & Slugs (`7` verified dossier slugs):**
   - Slugs: `motionlab`, `eisd-practicum`, `eisd-hrd`, `daspro-sql`, `cci`, `sre`, `produktifkuy`.
   - New App Router pages:
     - `src/app/record/[slug]/page.tsx` (`EN` SSG + per-book `generateMetadata`)
     - `src/app/id/record/[slug]/page.tsx` (`ID` SSG + per-book `generateMetadata`)
   - `swapLocalePath(pathname, target)` in `src/components/Header.tsx`: validate dynamic `/record/<slug>` against the 7 known dossier slugs (and `/work/<slug>` against project slugs) so switching `EN <-> ID` preserves the exact sub-route.
   - `src/app/sitemap.ts` & `CommandPalette.tsx`: include all 7 `/record/[slug]` (and `/id/record/[slug]`) dossier entries for direct `⌘K` jump and SEO indexing.
2. **Paper-Extraction Flight Bridge (`src/components/record/dossierFlight.ts` + `DossierFlightLayer.tsx`):**
   - Lightweight shared flight state storing `{ slug, fromRect, title, num, tldr, direction: "out" | "back" }`.
   - When a user clicks a 3D book on `/record` (after the hover/lead paper-pull): captures the pulled inner paper sheet's viewport rect, mounts a fixed hardware-accelerated flight sheet (`z-index: 150`) above the transition, navigates directly (`data-no-transition` bypassing the torn-paper veil exclusively for `/record` <-> `/record/[slug]` book flights so the paper flight itself IS the seamless transition, just like Carter's `T.flightRoute`!), interpolates smoothly (`expo.out`, `0.52s`) into `[data-dossier-paper]`'s exact bounding rect on `/record/[slug]`, and dissolves cleanly.
   - Clicking the floating `×` button (or pressing `Escape`) on `/record/[slug]` triggers the reverse flight back into `/record?focus=<slug>`, landing the sheet back inside its 3D folder! (Direct URL visits or `prefers-reduced-motion` render `/record/[slug]` immediately without flight).
3. **Bespoke 3D Cover Emblems (`public/media/dossiers/<slug>.png` / `.webp`):**
   - Generate 7 cohesive, studio-lit, dark-archival 3D cover emblems via `image-generator` (Nano Banana) — minimal tactile 3D objects inspired by Carter's Nightfall beveled rings / Strive chrome droplet / Clay module, strictly symbolic (zero fake screenshots or fake metrics) — framed cleanly on the center of each 3D book cover!
4. **Header & Quick Utility Dock (`src/components/Header.tsx`):**
   - Track `scrollY` and scroll delta (`lastY`):
     - `atTop = scrollY <= 40` (`hud-strip` collapses smoothly when `!atTop`).
     - `headerAway = scrollY > 88 && scrollingDown && !menuOpen && !topEdgeHover`.
   - Remove `.edge-files` (`FILE::WORK` / `FILE::MOTIONLAB` right-edge vertical tabs).
   - Render `.quick-dock` (`bottom: 1.1rem; right: var(--gutter)`): visible when `headerAway` is true, housing compact `40px` (`>= 44px` hit area on touch) `EN/ID` link, `Theme` toggle, and `⌘K` / `Menu` trigger.
5. **Assistant Cursors (`src/components/AssistantCursors.tsx`, replacing `CustomCursor.tsx`):**
   - Two autonomous cursors (`Herky · Sys` `#2541ff` & `Herky · Lab` `#c93b14` with `>= 4.5:1` white label contrast) driven by `gsap.ticker` spring physics, choreographed per route (`/` Hero handles & underline, `DecideBand`, `SelectedWorkBand`, `StickyFooter`; `/work` rotary wheel; `/record` 3D book notch; `/record/[slug]` ink signature; `/about` `ParticlePortrait` & tilt postcard). Zero user-cursor override (`#cursor` deleted).
6. **Micro-Motions & Typography:**
   - `/` Hero (`src/components/home/HeroLiveBuild.tsx`): make the 4 `.build-frame__corner` handles interactive (`pointerdown` / `pointermove` within `±26px` elastic resistance, snapping back with `elastic.out(1, 0.42)` on release and updating the dimension readout `px` live!).
   - `/about` (`src/components/views/AboutView.tsx`): place `<ParticlePortrait />` at the top, wrap `.postcard` and `.telemetry-card` with a reusable `<TiltShineCard>` (`±5.5deg` 3D perspective tilt + radial specular highlight following cursor, disabled on touch/reduced-motion), keep `[data-stack-field]` chip repulsion and `<InkSignature />`.
   - Typography CSS (`src/app/globals.css`): scope poster `--t-xl` to `.home-page` / `/` sections, and apply Carter's `--fs-100..500` editorial tokens across `.subpage-head`, `.case-article`, `.pitch-page`, `.about-office`, `.record-stage`, `.dossier-route`, and `.stage-major` heading clearance (without changing `.major-rows` or `CinemaModal`).

---

## 6. Left to the Builder
- Exact spring damping constants for the FLIP paper-flight tween (`0.48s-0.58s` `expo.out`) and `TiltShineCard` glare opacity (`0.08-0.14` dark / `0.22-0.30` light).
- Exact visual prompt composition for the 7 abstract 3D symbolic cover emblems so all 7 share consistent studio lighting and clean framing on their respective bookcloth tones.
- Collapsible compact archival list drawer/link at the bottom corner of `/record` (`Index 07`) so keyboard/screen-reader and fast-scanning recruiters can also jump straight to any `/record/[slug]` in 1 click.
