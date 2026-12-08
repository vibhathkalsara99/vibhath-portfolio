import type { NextConfig } from "next";

const mediaHeaders = [
  { key: "Content-Disposition", value: "inline" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Robots-Tag", value: "noindex, noimageindex" },
  {
    key: "Cache-Control",
    value: "public, max-age=86400, stale-while-revalidate=604800",
  },
];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      { source: "/images/:path*", headers: mediaHeaders },
      { source: "/certificates/:path*", headers: mediaHeaders },
      {
        source: "/cv/:path*",
        headers: [{ key: "Content-Disposition", value: "attachment" }],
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
