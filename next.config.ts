import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Export estático: el sitio se puede publicar en cualquier hosting (GitHub Pages, Netlify, Vercel...).
  // cacheComponents y partialPrefetching no son compatibles con output: "export".
  output: "export",
  images: { unoptimized: true },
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
