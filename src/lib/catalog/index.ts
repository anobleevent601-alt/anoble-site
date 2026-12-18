import "server-only";
import { BlobNotFoundError, head } from "@vercel/blob";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { SAMPLE_CATALOG } from "@/data/catalog";
import type { Catalog, Product } from "@/lib/rms/types";

/**
 * The website never calls Current RMS while someone is browsing.
 *
 * A scheduled job (/api/cron/sync-catalog) copies the catalogue out of
 * Current RMS and saves it as one JSON file in Vercel Blob. Every page reads
 * that saved copy. If Current RMS is down, the sync fails and the last good
 * copy stays in place, so the shop keeps working with yesterday's data.
 * Until the first sync has run, the site uses the sample catalogue bundled
 * with the code.
 */

export const SNAPSHOT_PATH = "catalog/latest.json";
const REVALIDATE_SECONDS = 15 * 60;

function isCatalog(x: unknown): x is Catalog {
  const c = x as Catalog;
  return !!c && Array.isArray(c.products) && Array.isArray(c.categories) && typeof c.syncedAt === "string";
}

let lastGood: Catalog | null = null;

const loadSnapshot = unstable_cache(
  async (): Promise<Catalog | null> => {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return null; // not set up yet: use the sample
    try {
      const meta = await head(SNAPSHOT_PATH);
      const res = await fetch(meta.url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`snapshot HTTP ${res.status}`);
      const data: unknown = await res.json();
      if (!isCatalog(data) || data.products.length === 0) throw new Error("snapshot is empty or invalid");
      lastGood = data;
      return data;
    } catch (err) {
      if (err instanceof BlobNotFoundError) return null; // first sync hasn't run yet
      console.warn("[catalog] could not read saved copy:", (err as Error).message);
      // Keep serving what we had. Throwing makes Next keep its previous cached copy too.
      if (lastGood) return lastGood;
      throw err;
    }
  },
  ["catalog-snapshot"],
  { revalidate: REVALIDATE_SECONDS, tags: ["catalog"] },
);

/** The catalogue for this request (saved Current RMS copy, else the bundled sample). */
export const getCatalog = cache(async (): Promise<Catalog> => (await loadSnapshot()) ?? SAMPLE_CATALOG);

export async function listCategories(department?: string) {
  const { categories } = await getCatalog();
  return department ? categories.filter((c) => c.department === department) : categories;
}

export async function listProducts(filter: { category?: string; department?: string } = {}): Promise<Product[]> {
  const { products } = await getCatalog();
  return products.filter(
    (p) => (!filter.category || p.category === filter.category) && (!filter.department || p.department === filter.department),
  );
}

export async function getProduct(slug: string) {
  const { products } = await getCatalog();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getProductsById(ids: string[]) {
  const { products } = await getCatalog();
  return products.filter((p) => ids.includes(p.id));
}
