import "server-only";
import { BlobNotFoundError, head } from "@vercel/blob";
import { unstable_cache } from "next/cache";
import { after } from "next/server";
import { cache } from "react";
import { CATALOG_RULES } from "@/config/site";
import { SAMPLE_CATALOG } from "@/data/catalog";
import { fetchRawProductPage, mapProducts, RMS_MAX_PAGES, RMS_PER_PAGE, rmsConfigured, type RmsProduct } from "@/lib/rms/current-rms";
import { fetchPopularity, type Popularity } from "@/lib/rms/popularity";
import { isPart, norm } from "@/lib/merch";
import { JOBS } from "@/data/jobs";
import { fetchJobLooks, type JobLooks } from "@/lib/rms/job-looks";
import { LOOKS } from "@/data/looks";
import type { Catalog, Product } from "@/lib/rms/types";

/**
 * The website never calls Current RMS while someone is browsing.
 *
 * A scheduled job (/api/cron/sync-catalog) copies the catalogue out of
 * Current RMS and saves it as one JSON file in Vercel Blob. Every page reads
 * that saved copy. If Current RMS is down, the sync fails and the last good
 * copy stays in place, so the shop keeps working with yesterday's data.
 * Until the first sync has run, the site reads Current RMS through Next's
 * data cache (refreshed daily in the background, see loadCachedRms), and
 * falls back to the sample catalogue bundled with the code.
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
 * No saved copy in Blob yet: read Current RMS through Next's data cache instead.
 * Each page of 100 products is cached on its own (one big entry is over the
 * cache's 2 MB limit) and refreshed in the background once a day, so visitors
 * get the cached copy straight away and an RMS outage keeps the last good copy.
 * Photo links are left out (they expire); pages use /api/rms-photo/<id>, which
 * the CDN caches for a day.
 */
const rmsPage = unstable_cache(
  async (page: number): Promise<RmsProduct[]> =>
    (await fetchRawProductPage(page)).map((p) => ({
      // Only what mapProducts reads, to keep each cache entry small.
      id: p.id,
      name: p.name,
      description: p.description,
      active: p.active,
      accessory_only: p.accessory_only,
      tag_list: p.tag_list,
      product_group: p.product_group ? { id: p.product_group.id, name: p.product_group.name } : null,
      icon: p.icon?.url || p.icon?.thumb_url ? { url: "photo" } : null,
      rental_rate: p.rental_rate ? { price: p.rental_rate.price } : null,
      accessories: p.accessories?.map((a) => ({ related_name: a.related_name, quantity: a.quantity })) ?? null,
    })),
  ["rms-products-page-v1"],
  { revalidate: 24 * 3600, tags: ["catalog"] },
);

let cachedRead: { at: number; data: Promise<Catalog | null> } | null = null;

function loadCachedRms(): Promise<Catalog | null> {
  if (!rmsConfigured()) return Promise.resolve(null);
  // Re-check the data cache at most once a minute per server.
  if (!cachedRead || Date.now() - cachedRead.at > 60_000) {
    cachedRead = {
      at: Date.now(),
      data: (async () => {
        const raw: RmsProduct[] = [];
        for (let page = 1; page <= RMS_MAX_PAGES; page++) {
          const batch = await rmsPage(page);
          raw.push(...batch);
          if (batch.length < RMS_PER_PAGE) break;
        }
        const c = mapProducts(raw);
        return { ...c, products: c.products.map((p) => ({ ...p, images: p.images.length ? [`/api/rms-photo/${p.id}`] : [] })) };
      })().catch((err) => {
        console.warn("[catalog] cached read of Current RMS failed:", (err as Error).message);
        cachedRead = null;
        return null;
      }),
    };
  }
  return cachedRead.data;
}

/* ---------- Order history (what gets ordered), for ranking ---------- */

export const POPULARITY_PATH = "catalog/popularity.json";

/** Saved copy written weekly by /api/cron/sync-popularity. */
const loadSavedPopularity = unstable_cache(
  async (): Promise<Popularity | null> => {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
    try {
      const meta = await head(POPULARITY_PATH);
      const res = await fetch(meta.url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (!res.ok) return null;
      const data = (await res.json()) as Popularity;
      return data && typeof data.products === "object" ? data : null;
    } catch {
      return null; // not saved yet, or Blob unreachable: rank without it
    }
  },
  ["popularity-snapshot"],
  { revalidate: REVALIDATE_SECONDS, tags: ["catalog", "popularity"] },
);

/**
 * Review copies only: read the order history straight from Current RMS (2 to 4
 * minutes) into Next's data cache for a day. Pages never wait for it: the first
 * visit starts the read in the background and shows the shop without it.
 */
const previewPopularity = unstable_cache(() => fetchPopularity(), ["rms-popularity-v1"], { revalidate: 24 * 3600, tags: ["popularity"] });
let previewPopularityRun: Promise<Popularity | null> | null = null;

async function loadPopularity(): Promise<Popularity | null> {
  const saved = await loadSavedPopularity().catch(() => null);
  if (saved) return saved;
  if (!rmsConfigured()) return null;
  if (!previewPopularityRun) {
    previewPopularityRun = previewPopularity().catch((err) => {
      console.warn("[catalog] preview order history read failed:", (err as Error).message);
      previewPopularityRun = null;
      return null;
    });
  }
  const run = previewPopularityRun;
  try {
    after(() => run); // keep the read going after the page is sent
  } catch {
    /* outside a request (build): fine */
  }
  return Promise.race([run, new Promise<null>((r) => setTimeout(() => r(null), 1500))]);
}

export function applyPopularity(c: Catalog, pop: Popularity | null): Catalog {
  if (!pop) return c;
  return {
    ...c,
    products: c.products.map((p) => {
      const x = pop.products[p.id];
      return x ? { ...p, orders: x.o, ordersByMonth: x.m, hiredWith: x.w } : p;
    }),
  };
}

/** The catalogue for this request (saved Current RMS copy, else on review copies a direct read, else the bundled sample). */
export const getCatalog = cache(async (): Promise<Catalog> => {
  const [base, pop] = await Promise.all([
    (async () => (await loadSnapshot()) ?? (await loadCachedRms()) ?? SAMPLE_CATALOG)(),
    rmsConfigured() ? loadPopularity() : Promise.resolve(null),
  ]);
  return applyRules(applyPopularity(base, pop));
});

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

/** A product by its exact Current RMS name, or the shortest name that starts with it. */
export async function findProductByName(name: string) {
  const { products } = await getCatalog();
  const n = norm(name);
  return products.find((p) => norm(p.name) === n) ?? products.filter((p) => norm(p.name).startsWith(n.trimEnd())).sort((a, b) => a.name.length - b.name.length)[0] ?? null;
}

/** Case study look pieces: sample slug first, then the real Current RMS name. */
export async function findLookProduct(l: { productSlug: string; name?: string }) {
  return (await getProduct(l.productSlug)) ?? (l.name ? await findProductByName(l.name) : null);
}

export async function getProductsById(ids: string[]) {
  const { products } = await getCatalog();
  return products.filter((p) => ids.includes(p.id));
}

/* ---------- Shop the look for every job (from its Current RMS order) ---------- */

export const JOB_LOOKS_PATH = "catalog/job-looks.json";

/** Saved copy written weekly by /api/cron/sync-job-looks. */
const loadSavedJobLooks = unstable_cache(
  async (): Promise<JobLooks | null> => {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
    try {
      const meta = await head(JOB_LOOKS_PATH);
      const res = await fetch(meta.url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (!res.ok) return null;
      const data = (await res.json()) as JobLooks;
      return data && typeof data.looks === "object" ? data : null;
    } catch {
      return null;
    }
  },
  ["job-looks-snapshot"],
  { revalidate: REVALIDATE_SECONDS, tags: ["catalog", "job-looks"] },
);

export const jobMatches = () => JOBS.map((j) => ({ slug: j.slug, date: j.date, match: j.match }));

/** Review copies only: read the job orders from Current RMS in the background, cached for a day. */
export const previewJobLooks = unstable_cache(() => fetchJobLooks(jobMatches()), ["rms-job-looks-v1"], { revalidate: 24 * 3600, tags: ["job-looks"] });

/**
 * Hire pieces for a job's shop the look, from src/data/looks.ts: items on the job's
 * Current RMS order checked against its photos first, then similar pieces picked by eye.
 */
export async function jobLookProducts(slug: string, limit = 36): Promise<{ product: Product; qty: number; similar?: boolean; x?: number; y?: number }[]> {
  const lines = LOOKS[slug];
  if (!lines?.length) return [];
  const { products, categories } = await getCatalog();
  const groupName = new Map(categories.map((c) => [c.slug, c.name]));
  const byId = new Map(products.map((p) => [p.id, p]));
  const out: { product: Product; qty: number; similar?: boolean; x?: number; y?: number }[] = [];
  for (const [id, qty, kind, x, y] of lines) {
    const p = byId.get(id);
    if (!p || isPart(p, groupName.get(p.category) ?? "")) continue;
    const at = x != null && y != null ? { x, y } : {};
    out.push(kind === 2 ? { product: p, qty: 1, similar: true, ...at } : { product: p, qty, ...at });
    if (out.length >= limit) break;
  }
  return out;
}
