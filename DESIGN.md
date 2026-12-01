# DESIGN.md — Rizky Herly portfolio

Single source of truth for concept, system and motion. Read before touching UI.

## Brief
- **Subject:** Rizky Ananda Herly ("Herky"), Information Systems undergraduate, Telkom University, Bandung.
- **Audience:** recruiters and hiring managers (backend, systems, product, creative-tech roles).
- **Job of the site:** get hired. Show three real projects with honest role boundaries, one pitch, the teaching and organisation record, and the MotionLab creative work.
- **Language:** English at `/`, Indonesian at `/id` (route based, so text is server rendered and SplitText never fights React).
- **Mode (impeccable):** Experience on home, Read on case studies.

## Concept card
```
Idea:        A portfolio that reads like a well kept system: every piece of work is a record
             with its role, scope and proof labelled, and nothing is claimed without a source.
Anchor:      Information Systems + backend/database role + Rizky's own factual guardrails
             (prototype UI, animated showcase preview, team preview, payment prototype).
Metaphor:    The record. Hairline tables, field labels in mono (role, scope, proof, media).
Signature:   Hero wordmark "RIZKY HERLY" as live ink (OGL flowmap): data in motion that the
             visitor stirs, settling back into type. Secondary: the winding pipeline (process).
Emotion:     Precise and confident in the first second, then a little playful when the ink moves.
Motion verb: "commit": things arrive fast and lock into their row, like a write that settles.
Screenshot:  Paper ground, the wordmark mid-ripple with a cobalt and vermilion fringe,
             corner records around it.
```
Genericness test: a generic model would ship a dark hero + gradient + three cards. Changed: paper
ground, wide variable grotesk at 125 width, honesty labels as the visual language, index list
instead of cards, poster-first video.

## Palette (by role)
| Token | Hex | Role |
|---|---|---|
| `--paper` | `#f3f0e7` | ground for hero, work, pitch, ledger, about, case studies |
| `--paper-2` | `#e8e3d6` | hover wash, secondary surface, stat cards |
| `--charcoal` | `#161618` | MotionLab vault, case study media bands |
| `--obsidian` | `#121212` | sticky footer, menu overlay, cinema modal, loader, curtain |
| `--ink` | `#121212` | text on paper (contrast 15.9:1) |
| `--ink-2` | `#55524b` | muted text on paper (6.9:1) |
| `--ink-inv` | `#f3f0e7` | text on charcoal, obsidian, cobalt |
| `--ink-inv-2` | `#a9a59b` | muted text on dark (7.6:1 on charcoal) |
| `--cobalt` | `#2541ff` | accent, nav blob, process band (paper on cobalt 6.6:1) |
| `--vermilion` | `#ff5b2e` | micro accent only (underline, live dot, ink fringe). Never body text on paper. |
| `--line` | `rgb(18 18 18 / .14)` | hairlines on paper |
| `--line-inv` | `rgb(243 240 231 / .16)` | hairlines on dark |

Band rhythm (home): paper hero → paper principles → paper work → **cobalt** process → paper pitch →
**charcoal** MotionLab → paper ledger → paper about → **obsidian** sticky footer.

## Type
- **Mona Sans** (variable, wdth 75..125, wght 200..900) for display and text. Display at
  `font-stretch: 125%`, weight 800, tracking -0.045em, leading 0.86. Text at 100% width, 400, 17px / 1.55.
- **Martian Mono** (variable) for field labels, HUD, index numbers, dates, stack tags. 11 to 13px,
  uppercase only for HUD keys.
- Scale: `--t-mega` wordmark, `--t-xl` section titles, `--t-l` statements, `--t-m` row titles.

## Grid and shape
- 12 columns, fluid gutter. Hang text from column 1, 4 and 7. Mobile: 4 columns.
- Radius: 0 for media frames and tables, 999px only for pills (nav, chips, buttons). Main page
  sheet gets a 28px bottom radius when it lifts off the sticky footer.

## Motion system (one clock)
- **GSAP + ScrollTrigger + SplitText + Lenis** on `gsap.ticker`: scroll, reveals, hero intro,
  process path, curtain, loader, parallax, header hide/show.
- **Motion (`motion/react`, LazyMotion `domAnimation`)** only for React UI state: nav blob
  (`layoutId`), command palette, cinema modal, ledger expand. Never on an element GSAP owns.
- **OGL** only inside the fluid wordmark (hero + footer). Dynamic import, paused off screen,
  not mounted under reduced motion.
- Eases: `expo.out` entrances, `expo.inOut` curtains, `power3.out` small UI. Stagger 20 to 80ms.
- Idle: the hero ink keeps a slow virtual stir when the pointer is still; paused off screen.
  Inner reading pages (`/about`, `/work/[slug]`, `404`) intentionally stay still at rest so
  recruiters can read relational ERDs, scope tables, and prose without background motion.

## Micro-interactions (one per role)
- Primary buttons and CTAs: fill floods from the pointer side.
- Nav links: cobalt blob slides to the hovered or current item with a 1px tactile lift.
- Project rows: title shifts right 12px + floating tilted poster follows the pointer (desktop),
  inline poster on touch.
- Media cards: image scales inside its clipped frame, play chip fills (duplicate cursor pill removed on vault cards in the "remove one accessory" pass).
- Inline links: underline at rest that rises into a band.
- Utility links: colour only.

## Honesty labels (content rules)
- ObatIn video: "Prototype UI. The 84% adherence figure is a design visualisation."
- Warehouse Track video: "Animated showcase preview". No Railway link. The conference paper stays private.
- Pelita Bahagia video: "Team preview". Midtrans Snap: "prototype, not shipped".
- CareerCode: "Concept and pitch assignment". Figures are projections from the pitch.
- EISD HRD: Executed vs Planned shown separately.
- No em or en dashes in visible copy. Sentence case. No filler verbs.

## Accessibility
- One `<h1>` per page, skip link first, native cursor always, focus-visible on every control,
  everything readable with reduced motion (no Lenis, no GL, no reveals).
