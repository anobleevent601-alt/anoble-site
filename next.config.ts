import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Private preview: keep search engines out until launch (see SITE.launched).
  async headers() {
    if (process.env.NEXT_PUBLIC_SITE_LIVE === "true") return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
