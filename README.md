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

## Private documents
Keep the CV outside the repository. Next.js publishes files in `public/` even when the site has no links to them.

## Herky Radio

Run `npm run spotify:connect` on the owner's Mac and open [the local setup page](http://127.0.0.1:3327/). It stays open for one hour. In the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard), register a Personal Web API app with the exact redirect URI `http://127.0.0.1:3327/callback`. The [Personal tier](https://developer.spotify.com/personal/documentation/web-api/concepts/access-tiers) requires a Premium account.

Enter the public Client ID in the local form. Spotify handles the login and read permissions. The helper checks the portfolio owner's profile, then saves the credentials to `~/.config/herky-portfolio/spotify.json` with mode 0600. It uses PKCE and never needs a Client Secret. Refresh About to see the result. The public endpoint returns only current or recent track metadata and approximate recency. Listeners can follow the track link. No music is streamed through this site.

For hosting, set `SPOTIFY_CLIENT_ID` and `SPOTIFY_REFRESH_TOKEN` as server-side production variables in the correct Vercel project. Keep the token sensitive and outside the repository. Never prefix these variables with `NEXT_PUBLIC_`. Redeploy after changing them. Without credentials the vinyl links to the public music profile.

[Spotify grants expire six months after authorization](https://developer.spotify.com/blog/2026-06-18-refresh-token-expiration). To renew, run `npm run spotify:connect` with the same app, authorize again, update the production refresh token and redeploy. When the grant expires, the public page falls back to the music profile.

To stop sharing, run `npm run spotify:disconnect`, [revoke access](https://www.spotify.com/account/apps/), remove the production variables and redeploy.

## Publication

The canonical URL defaults to `https://herky.dev`. Set `NEXT_PUBLIC_SITE_URL` at build time to override it. Check domain ownership and DNS before promoting the final build. Review the source manifest with `vercel deploy --dry` after login. Only the application in `src`, public assets, npm manifests and build configuration belong in a release. The raw media, private documents, local setup scripts and Git history stay outside the upload.
