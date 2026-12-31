import type { NextConfig } from "next";

// cacheComponents is intentionally OFF: it keeps previous routes in the DOM
// (hidden with <Activity>), which breaks the GSAP page lifecycle in src/engine
// (cleanup must revert SplitText and ScrollTriggers on an unmounted page).
const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/favicon.ico", destination: "/icon.svg", permanent: false },
      { source: "/about/hobby", destination: "/about#socials", permanent: true },
      { source: "/id/about/hobby", destination: "/id/about#socials", permanent: true },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
