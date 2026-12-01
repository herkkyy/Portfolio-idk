# Rizky Ananda Herly (herky.) · Personal Portfolio

Bilingual (`EN` / `ID`) personal portfolio for **Rizky Ananda Herly**, Information Systems undergraduate at Telkom University, Bandung.

## Stack
- **Next.js 16 (App Router, TypeScript)** + Tailwind CSS v4 + custom Swiss editorial tokens (`DESIGN.md`)
- **GSAP 3** (`ScrollTrigger`, `SplitText`) + **Lenis** smooth scroll driven by a single `gsap.ticker` clock
- **OGL** WebGL fluid ink wordmark (`FluidWordmark`) with graceful static/reduced-motion fallback
- **Motion (`motion/react` `LazyMotion`)** for UI state morphing (`layoutId` nav pill)
- **Radix Dialog + `cmdk`** for the `⌘K` Recruiter Command Palette and single-stream `WithIdleFade` Cinema Lightbox

## Development & Production QA
```bash
npm run dev       # local dev server (http://localhost:3000)
npm run build     # production build
npm run start     # production server

# Re-transcode raw media into public/media/ (leaves raw asset folders untouched):
FFMPEG=/Users/rizkyherly/.local/bin/ffmpeg ./scripts/optimize-media.sh

# Run Awwwards static/browser QA scripts (installed in .agents/skills/):
node .agents/skills/awwwards/scripts/audit.mjs http://127.0.0.1:4400/
node .agents/skills/awwwards/scripts/shoot.mjs http://127.0.0.1:4400/ --crawl --nav
```

## Replacing the Placeholder CV
Drop your final CV PDF at `public/cv-rizky-ananda-herly-placeholder.pdf` (or update `SITE_META.cvUrl` in `src/data/site.ts` and remove the placeholder label in `EN`/`ID` dictionaries).
