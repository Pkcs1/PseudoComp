import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    // Old course and lesson slugs, kept so existing links and bookmarks still open.
    return [
      {
        source: "/courses/:track/struct-praktikum-go",
        destination: "/courses/:track/struct-dan-format-go",
        permanent: true,
      },
      { source: "/courses/dasar-alpro-1", destination: "/courses/dasar-pseudocode", permanent: true },
      {
        source: "/courses/dasar-alpro-1/:lesson*",
        destination: "/courses/dasar-pseudocode/:lesson*",
        permanent: true,
      },
    ];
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
