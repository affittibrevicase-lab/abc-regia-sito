import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained bundle for Coolify on Hetzner; Netlify (preview) uses its own Next.js runtime.
  output: process.env.NETLIFY ? undefined : "standalone",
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
