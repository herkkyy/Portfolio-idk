# DESIGN.md - Rizky Ananda Herly Portfolio (v5)

Single source of truth for concept, `antislop` dials, studied motion choreography, palette tokens, and factual guardrails.

## Design Read & Three Dials (`antislop`)
Reading this as: a recruiter-facing multi-route engineering and product portfolio for Rizky Ananda Herly ("Herky"), uniting S&B Webdesign's frame-accurate homepage scroll choreography (with 70% trimmed copy), Carter Ogunsola's tactile dual-theme paper shader + torn-paper veil + twin rotary press wheel, and This Was Major's `/motionlab` cinema stage.

`Dial: ENERGY 3 / RHYTHM 3 / MOTION 3`

### One-Line Decision Reasons (`R-31`)
- **Multi-route architecture (`/`, `/work`, `/work/[slug]`, `/work/careercode`, `/motionlab`, `/record`, `/about`):** Isolates high-impact storytelling on `/` from deep evidence on sub-routes so no screen crowds the eye.
- **Carter Torn-Paper Veil & Boot Counter (`PaperVeil.tsx` — `R-19`):** Smooth, non-skippable archival torn-cardstock wipe (`0 -> 100` right-edge counter + `(H)[R]` bottom-left mark on boot; torn deckle-edge sheet wipe under persistent header on route changes) unifies session entry and sub-route navigation.
- **2-Pass FBO + Comet-Tail Halftone Ripple (`PaperRippleCanvas.tsx` — `R-07`):** Reproduces print-shop folded stock with cursor-wake grain refraction and 45-degree halftone click shockwaves (`RING_LIFE = 1.9s`), sleeping at `0%` GPU when idle.
- **S&B Homepage Choreography (`HeroLiveBuild`, `DecideBand`, `KineticSplitBand`, `SelectedWorkBand`, `ProcessBand`):** Replaces generic fade-ups with studied interactive artboard handles, a 5-stage scrubbed typography/system decision pin, kinetic `Systems x Business` split, velocity-tilted autoplay preview, and sticky curtain footer reveal.
- **Carter Twin Rotary Wheel on `/work`:** Lets visitors spin through all 4 works (`01 ObatIn`..`04 CareerCode.id`) with instant muted video playback on the left arc, 6-word clarity in the center, and synchronized emblem plates on the right (`WHEEL | GRID | LIST`).
- **Interactive Slide-by-Slide Stage on `/work/careercode`:** Presents the 15-minute internship pitch one slide at a time (`Prev/Next` + `<-/->` keys + filmstrip + synced KPIs) instead of dumping walls of text on the index.
- **Isolated Cinema Dark Stage on `/motionlab` (`R-01`, `R-13`):** Confines `#070709` + `#0068fa` spotlight styling to the 4 MotionLab PR reels (`:has(:hover)` row focus + `WithIdleFade` audio player).
- **Copy & Contrast Discipline (`R-02`, `R-09`, `R-25`, `R-36`):** Zero em/en dashes, zero decorative pills above `<h1>`, WCAG AA verified in both Dark Charcoal and Light Paper themes, and explicit honesty boundaries on every prototype or team build.
