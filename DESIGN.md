# DESIGN.md: Rizky Ananda Herly Portfolio (v6)

Single source of truth for concept, antislop dials, studied motion choreography, palette tokens, and factual guardrails.

## Design Read & Three Dials
Reading this as: a recruiter-facing bilingual (EN and ID) engineering, product, and creative-technology portfolio for Rizky Ananda Herly ("Herky"), uniting Seiler & Bruttel's homepage scroll choreography, winding ribbons, Der Weg cobalt spline map, global cursor + ghost cursor, and CodeHands footer with Carter Ogunsola's tactile paper shader, torn-paper veil, twin rotary press wheel, 7 interactive 3D dossier books, and This Was Major's highlight-gated MotionLab screening room.

`Dial: ENERGY 3 / RHYTHM 3 / MOTION 3`

## Palette & Contrast Tokens
- **Dark Charcoal (default):** Background `#0f0f10`, elevated card `#15161a`, foreground `#f5f4f1`, muted `#a7a49c`, link accent `#92a3ff`, primary cobalt `#2541ff`, footer code cobalt `#3a1fff`, secondary vermilion `#ff5b2e`.
- **Light Paper:** Background `#f6f4ef`, elevated card `#eeebe3`, foreground `#161618`, muted `#56544f`, link accent `#1d35d8`, primary cobalt `#2541ff`, secondary vermilion `#d9411a`.
- **MotionLab Screening Room:** Dedicated dark cinema surface `#070709` with `#0068fa` highlight focus ring.

## Typography & Layout Discipline
- **Display & Sans:** Mona Sans (`--f-display`, `--f-sans`) for geometric headlines and clean body prose (`60-72ch` reading width).
- **Technical Mono:** JetBrains Mono (`--f-mono`) with `tabular-nums` for counters, schema keys, volume stamps, and live Bandung WIB clock.
- **Touch & Mobile Budget:** Native OS inertial touch scrolling (`Lenis` bypassed on coarse pointers), `ScrollTrigger.config({ ignoreMobileResize: true })`, DPR capped at `1.15-1.25` on touch WebGL canvases, and `44px` minimum interactive tap targets.

## Studied Motion & Component Decisions
- **Multi-route architecture (`/`, `/work`, `/work/[slug]`, `/work/careercode`, `/motionlab`, `/record`, `/about`):** Separates high-clarity narrative on `/` from deep evidence on sub-routes.
- **Torn-Paper Veil & Boot Counter (`PaperVeil.tsx`):** Smooth, non-skippable archival torn-cardstock wipe (`0` to `100` odometer under `2.5s` on boot; deckle-edge wipe under persistent header on route changes).
- **Global Scaling Cursor & Multi-Route Ghost Cursor (`CustomCursor.tsx`):** Scales smoothly from `10px` dot to `36px` link halo and `86px` cobalt action pill across every route, paired with an autonomous Herky Ghost Cursor providing route-specific guidance (and a compact bottom toast on mobile).
- **Thick Serpentine Ribbons & Der Weg Process Map (`KineticSplitBand.tsx`, `SelectedWorkBand.tsx`, `ProcessBand.tsx`):** Edge-to-edge `44px` cobalt ribbons, instant warm-pool video hover preview, a full-bleed `#2541ff` Catmull-Rom 2-loop spline map lighting milestones `01` to `04` (collapsing cleanly to a vertical editorial list below `900px`), and a `360`-degree loop wrapping around the circular `/work` CTA disc.
- **CodeHands & Directional Fluid Spotlight Footer (`CodeHandsCanvas.tsx`, `FluidWordmark.tsx`, `StickyFooter.tsx`):** Two 21-capsule 3D hands rendered from real project SQL, Laravel, and TypeScript characters reaching across the footer (`#3a1fff` to `#f3f0e7` near the pointer), above an outlined `HERKY.` wordmark illuminated internally by velocity-direction fluid trails.
- **Highlight-Gated MotionLab Stage (`MotionLabView.tsx`, `ViewportVideo.tsx`):** Reel cards stay paused on sharp posters at rest and play strictly when highlighted by the cursor (or tapped into the audio screening modal on mobile).
- **Code Particle Portrait, 7 3D Dossier Books & Ink Signature (`ParticlePortrait.tsx`, `OrgBooksStage.tsx`, `OrgBookReader.tsx`, `InkSignature.tsx`):** Top of `/record` assembles Rizky's portrait out of `GL_POINTS` code glyphs with 3D gaze tilt, hover color brush, and click radial color wave; below sit 7 separate 3D die-cut dossier books (`N°01` to `N°07`) opening into an editorial paper reader with live SVG progress ring TOC, diagonal arrow-roll proof links, and a variable-pressure fountain-pen ink signature.
