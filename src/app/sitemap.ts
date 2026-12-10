import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";
import { PRODUCTS } from "@/data/catalog";
import { WORK } from "@/data/work";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/hire", "/hire/production", "/work", "/services", "/about", "/contact"];
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}` })),
    ...WORK.map((w) => ({ url: `${SITE.url}/work/${w.slug}` })),
    ...PRODUCTS.filter((p) => p.department !== "production").map((p) => ({ url: `${SITE.url}/hire/item/${p.slug}` })),
  ];
}
