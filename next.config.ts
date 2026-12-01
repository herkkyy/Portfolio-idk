import type { NextConfig } from "next";

// cacheComponents is intentionally OFF: it keeps previous routes in the DOM
// (hidden with <Activity>), which breaks the GSAP page lifecycle in src/engine
// (cleanup must revert SplitText and ScrollTriggers on an unmounted page).
const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
