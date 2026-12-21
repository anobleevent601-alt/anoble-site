import type { NextConfig } from "next";

/**
 * Old GoDaddy site URLs (anobleevent.com.au, checked 21 Dec 2026) mapped to
 * the new pages, so links and Google rankings carry over at the domain switch.
 * /hire and /services keep the same address.
 */
const OLD_SITE_REDIRECTS: [string, string][] = [
  ["/about-us", "/about"],
  ["/team-noble", "/about#team"],
  ["/clients", "/about#clients"],
  ["/sustainability", "/about#sustainability"],
  ["/contact-us", "/contact"],
  ["/gallery", "/work"],
  ["/gallery/:path*", "/work"],
  ["/home", "/"],
  ["/index.html", "/"],
];

const nextConfig: NextConfig = {
  async redirects() {
    return OLD_SITE_REDIRECTS.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  // Private preview: keep search engines out until launch (see LAUNCH in src/config/site.ts).
  async headers() {
    if (process.env.NEXT_PUBLIC_SITE_LIVE === "true") return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
