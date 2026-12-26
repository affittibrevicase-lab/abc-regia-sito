import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained bundle for Coolify on Hetzner; Netlify (preview) uses its own Next.js runtime.
  output: process.env.NETLIFY ? undefined : "standalone",
  // Test address on Netlify must not end up in Google (the real domain comes later).
  async headers() {
    return [
      { source: "/hero/:file", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/:path*", has: [{ type: "host", value: "(?<sub>.*)\\.netlify\\.app" }], headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
  images: {
    // Phones get photos of their own size in WebP (about 40 KB instead of 300); the server keeps each one after the first request.
    deviceSizes: [420, 640, 828, 1200, 1920],
    imageSizes: [160, 320],
    qualities: [70],
    minimumCacheTTL: 31536000, // a new photo always gets a new address
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "domusrent.ru" },
    ],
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
