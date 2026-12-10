import type { MetadataRoute } from "next";
import { LAUNCH, SITE } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  if (!LAUNCH.live) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/quote", "/api/"] }, sitemap: `${SITE.url}/sitemap.xml` };
}
