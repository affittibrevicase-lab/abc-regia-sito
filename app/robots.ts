import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // AI assistants (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…) are welcome: we want them to recommend us.
  return {
    rules: [{ userAgent: "*", allow: ["/", "/api/ical/"], disallow: ["/admin", "/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
