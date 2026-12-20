import "server-only";
import { BlobNotFoundError, head } from "@vercel/blob";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { activeSeasons, CATALOG_RULES } from "@/config/site";
import { SAMPLE_CATALOG } from "@/data/catalog";
import { fetchCatalogFromRms, rmsConfigured } from "@/lib/rms/current-rms";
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

/** Drops anything Tony doesn't want for hire (set build groups, no-web tags). Applied on every read and in the sync. */
export function applyRules(c: Catalog): Catalog {
  const lc = (x: string) => x.trim().toLowerCase();
  const badGroups = new Set(CATALOG_RULES.excludedGroups.map(lc));
  const badTags = new Set(CATALOG_RULES.excludedTags.map(lc));
  // "Set Build" also hides "Set Build - Paint", "Set Build - Steel" and so on.
  const hiddenGroup = (name: string) => [...badGroups].some((b) => lc(name) === b || lc(name).startsWith(`${b} - `));
  const categories = c.categories.filter((g) => !hiddenGroup(g.name));
  const keep = new Set(categories.map((g) => g.slug));
  const products = c.products.filter((p) => keep.has(p.category) && !(p.tags ?? []).some((t) => badTags.has(lc(t))));
  return { ...c, categories, products };
}

/**
 * Review copies only (Vercel preview deployments): with no saved copy yet,
 * read Current RMS directly and keep it in memory for 30 minutes (RMS photo
 * links last ~90). Too big for the Next data cache, hence memory.
 * The live site never does this; it only uses the saved copy.
 */
let preview: { at: number; data: Promise<Catalog | null> } | null = null;
/** Product id -> current signed RMS photo link (review copies only). */
const previewPhotos = new Map<string, string>();

function loadLivePreview(): Promise<Catalog | null> {
  if (process.env.VERCEL_ENV !== "preview" || !rmsConfigured()) return Promise.resolve(null);
  if (!preview || Date.now() - preview.at > 30 * 60_000) {
    preview = {
      at: Date.now(),
      // Pages link to /api/rms-photo/<id>, which redirects to a fresh RMS link,
      // so photos never expire and pages stay small.
      data: fetchCatalogFromRms()
        .then((c) => {
          previewPhotos.clear();
          for (const p of c.products) if (p.images[0]) previewPhotos.set(p.id, p.images[0]);
          return { ...c, products: c.products.map((p) => ({ ...p, images: p.images.length ? [`/api/rms-photo/${p.id}`] : [] })) };
        })
        .catch((err) => {
        console.warn("[catalog] preview read of Current RMS failed:", (err as Error).message);
        preview = null;
        return null;
      }),
    };
  }
  return preview.data;
}

/** Review copies only: the current RMS photo link for a product. */
export async function previewPhotoUrl(id: string) {
  await loadLivePreview();
  return previewPhotos.get(id) ?? null;
}

/** The catalogue for this request (saved Current RMS copy, else on review copies a direct read, else the bundled sample). */
export const getCatalog = cache(
  async (): Promise<Catalog> => applyRules((await loadSnapshot()) ?? (await loadLivePreview()) ?? SAMPLE_CATALOG),
);

/** Theme filter list: themes in use, seasonal ones that are on right now first, then by number of products. */
export function themesFor(products: Product[]) {
  const counts = new Map<string, number>();
  for (const p of products) for (const t of p.themes) counts.set(t, (counts.get(t) ?? 0) + 1);
  const seasonal = activeSeasons().map((s) => s.theme).filter((t) => counts.has(t));
  const rest = [...counts.entries()].filter(([t]) => !seasonal.includes(t)).sort((a, b) => b[1] - a[1]).map(([t]) => t);
  return [...seasonal, ...rest];
}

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
