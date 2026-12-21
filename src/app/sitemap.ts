import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";
import { getCatalog } from "@/lib/catalog";
import { WORK } from "@/data/work";
import { LANDINGS, landingHref } from "@/data/landing";
import { jobBySlug, photosOf } from "@/lib/photos";

export const revalidate = 3600;

const abs = (p: string) => (/^https?:/.test(p) ? p : `${SITE.url}${p}`);

/** Everything search engines should index, with images so photos show in image search. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, categories, syncedAt } = await getCatalog();
  const shopDate = new Date(syncedAt);
  const pages: [string, number][] = [["", 1], ["/hire", 0.9], ["/services", 0.9], ["/work", 0.8], ["/activations", 0.8], ["/about", 0.6], ["/contact", 0.6]];
  const usedGroups = new Set(products.map((p) => p.category));
  return [
    ...pages.map(([p, priority]) => ({ url: `${SITE.url}${p}`, priority, changeFrequency: "weekly" as const })),
    ...LANDINGS.map((l) => ({ url: abs(landingHref(l)), priority: 0.8, changeFrequency: "monthly" as const })),
    ...categories
      .filter((c) => usedGroups.has(c.slug) && c.slug !== "item" && c.slug !== "production")
      .map((c) => ({ url: `${SITE.url}/hire/${c.slug}`, lastModified: shopDate, priority: 0.7, changeFrequency: "weekly" as const })),
    ...WORK.map((w) => {
      const j = jobBySlug(w.photos);
      return {
        url: `${SITE.url}/work/${w.slug}`,
        lastModified: j?.date && /^\d{4}-\d{2}/.test(j.date) ? new Date(j.date.length === 7 ? `${j.date}-01` : j.date) : undefined,
        priority: w.featured ? 0.7 : 0.5,
        images: photosOf(w.photos).slice(0, 10).map((p) => abs(p.src)),
      };
    }),
    ...products.map((p) => ({ url: `${SITE.url}/hire/item/${p.slug}`, lastModified: shopDate, priority: 0.6, images: p.images.slice(0, 4).map(abs) })),
  ];
}
