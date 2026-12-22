import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained bundle for Coolify on Hetzner; Netlify (preview) uses its own Next.js runtime.
  output: process.env.NETLIFY ? undefined : "standalone",
  // Test address on Netlify must not end up in Google (the real domain comes later).
  async headers() {
    return [{ source: "/:path*", has: [{ type: "host", value: "(?<sub>.*)\\.netlify\\.app" }], headers: [{ key: "X-Robots-Tag", value: "noindex" }] }];
  },
  images: {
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
