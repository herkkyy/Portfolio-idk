# DESIGN.md - Rizky Ananda Herly Portfolio

Single source of truth for design direction, `antislop` dials, palette tokens, typography, motion, and factual guardrails.

## Design Read & Three Dials (`antislop`)
Reading this as: a recruiter-facing multi-route engineering and product portfolio for Rizky Ananda Herly ("Herky"), combining Carter Ogunsola's tactile print-shop calm, S&B Webdesign's low-density story flow, and This Was Major's broadcast cinema stage.

`Dial: ENERGY 3 / RHYTHM 2 / MOTION 2`

### One-Line Decision Reasons (`R-31`)
- **Multi-route architecture (`/`, `/work`, `/work/[slug]`, `/work/careercode`, `/motionlab`, `/record`, `/about`):** Separates surface scanning from deep proof so no screen feels crowded.
- **45-degree halftone ripple canvas (`PaperRippleCanvas` — `R-07`):** Grounds the site in tactile printmaking and systems telemetry while reacting to clicks (`RING_LIFE = 1.9s`) and resting at `0%` GPU when still.
- **Dual tactile theme (`[data-theme="dark"]` & `[data-theme="light"]` — `R-21`, `R-34`):** Gives recruiters either matte charcoal studio focus or archival letterpress paper readability, both passing WCAG AA contrast (`R-25`).
- **Isolated electric-cobalt cinema surface (`#000000` + `#0068fa` — `R-01`, `R-13`):** Confined strictly to `#loader` / `#curtain` transitions and the `/motionlab` video screening stage so video color pops without turning the whole site into a neon glow.
- **Typography (`Mona Sans` variable + `Martian Mono` — `R-06`):** Wide grotesque headlines set clear hierarchy in 15 to 30 words per band; monospace marks tabular timestamps, route stamps, ERD keys, and durations.
- **Radius hierarchy (`R-11`):** `0px` / `4px` on relational tables and stamp edges, `10px` on tactile work cards and postcards, `999px` strictly on navigation pills and mode switchers.
- **No decorative pills above `<h1>` (`R-09`):** Identity metadata sits as plain flat monospace text, never wrapped in glowing capsule badges above headings.
- **Copy discipline (`R-02`, `R-15`, `R-16`, `R-36`, `R-38`):** Zero em/en dashes, zero AI filler verbs, concrete action labels, and explicit honesty tags on every prototype or team asset.

## Palette Tokens

| Token | Dark Charcoal (`[data-theme="dark"]` - Default) | Light Cardstock (`[data-theme="light"]`) | Major Stage / Veil (`.stage-major`, `#curtain`, `#loader`) |
|---|---|---|---|
| `--bg` | `#1e1e1f` | `#e5e4e0` | `#070709` / `#000000` |
| `--surface` | `#262628` | `#f8f7f4` | `#101218` |
| `--card` | `#222225` | `#efeeea` | `#0c0d12` |
| `--ink` | `#f5f5f3` (15.1:1) | `#181819` (13.8:1) | `#eef5ff` (18.2:1) |
| `--ink-2` | `#b5b4ae` (7.4:1) | `#4d4c48` (6.4:1) | `#a4b3c6` (8.6:1) |
| `--spot` | `#e87758` (terracotta) | `#a8381b` (burnt terracotta) | `#0068fa` (electric cobalt) |
| `--accent` | `#4c74ff` | `#1f3fff` | `#0068fa` |
| `--line` | `rgba(245, 245, 243, 0.12)` | `rgba(24, 24, 25, 0.14)` | `rgba(238, 245, 255, 0.14)` |

## Motion & Video Architecture
- **One clock:** `GSAP 3 + ScrollTrigger + Lenis` on `gsap.ticker`. Disabled cleanly under `prefers-reduced-motion: reduce`.
- **Major Broadcast Veil (`#loader` & `#curtain`):** Black `#000000` screen with centered `#0068fa` `HERKY.` wordmark + destination stamp and bottom full-bleed `0 % -> 100 %` cobalt progress bar. Skippable on boot (`~1.0s` first visit, `~0.38s` repeat via `sessionStorage`), crisp `~0.58s` sweep on sub-route navigation.
- **Instant Autoplay Video (`ViewportVideo` & `CaseMediaPlayer`):** Immediate `<img>` poster paint for fast LCP, followed by cached `Blob` (`URL.createObjectURL`) muted loop playback when in viewport (`0` aborted range requests).

## Locked Factual Guardrails
1. **01 ObatIn (`/work/obatin`):** MotionHack 5.0 1st Place Winner; role `Digital Business` in a 4-person team. Video (`19.50s`) labelled prototype UI (`84% Daily Adherence` is a design visualization).
2. **02 Warehouse Track (`/work/warehouse-track`):** Academic MPSI 4-person team; role `Backend Developer & Database Designer` (inbound, rack capacity, QC, reject handling, stock opname, RBAC). Video (`22.50s`) labelled animated showcase preview; 15-table anonymized ERD from public migrations; conference PDF stays private; dead Railway URL omitted.
3. **03 CMS Pelita Bahagia (`/work/pelita-bahagia`):** CCI R&D external partner project; role `Backend Developer` (strictly not full-stack). Midtrans Snap framed as an integration prototype declined by the foundation due to tax and fees. Video (`22.00s`) labelled team preview.
4. **04 CareerCode.id (`/work/careercode`):** MotionLab Digital Business Internship 15-minute pitch assignment (`Feb 13-23, 2026`), strictly framed as a concept & pitch (not a built app). Concise preview card on `/` and `/work`; full 4 KPIs and 3 slides live at `/work/careercode`.
5. **Experience & MotionLab (`/record` & `/motionlab`):** Chronologically separated 5 MotionLab stages, `Executed` vs `Planned` split in EISD HRD, 3 separate SRE Tel-U records, and accurate tool roles (`CapCut` editing, `Remotion` programmatic React video, `Claude Code` AI coding assistant for Remotion).
