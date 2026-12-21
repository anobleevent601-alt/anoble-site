import type { MetadataRoute } from "next";
import { LAUNCH, SITE } from "@/config/site";

/** AI search and answer engines we want to read the site once it launches. */
const AI_CRAWLERS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot"];

export default function robots(): MetadataRoute.Robots {
  if (!LAUNCH.live) return { rules: { userAgent: "*", disallow: "/" } };
  const disallow = ["/quote", "/api/"];
  return {
    rules: [
      { userAgent: "*", allow: ["/", "/api/rms-photo/"], disallow },
      { userAgent: AI_CRAWLERS, allow: ["/", "/api/rms-photo/"], disallow },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
