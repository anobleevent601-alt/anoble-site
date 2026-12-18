import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";
import { getCatalog } from "@/lib/catalog";
import { WORK } from "@/data/work";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products } = await getCatalog();
  const pages = ["", "/services", "/activations", "/hire", "/hire/production", "/work", "/about", "/contact"];
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}` })),
    ...WORK.map((w) => ({ url: `${SITE.url}/work/${w.slug}` })),
    ...products.filter((p) => p.department !== "production").map((p) => ({ url: `${SITE.url}/hire/item/${p.slug}` })),
  ];
}
