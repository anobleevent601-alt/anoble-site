import "server-only";
import { BlobNotFoundError, head } from "@vercel/blob";
import { unstable_cache } from "next/cache";
import { after } from "next/server";
import { cache } from "react";
import { CATALOG_RULES } from "@/config/site";
import { SAMPLE_CATALOG } from "@/data/catalog";
import { fetchCatalogFromRms, rmsConfigured } from "@/lib/rms/current-rms";
import { fetchPopularity, type Popularity } from "@/lib/rms/popularity";
import { isPart, norm } from "@/lib/merch";
import { JOBS } from "@/data/jobs";
import { fetchJobLooks, type JobLooks } from "@/lib/rms/job-looks";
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
  if (process.env.VERCEL_ENV !== "preview" || !rmsConfigured()) return null;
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
    (async () => (await loadSnapshot()) ?? (await loadLivePreview()) ?? SAMPLE_CATALOG)(),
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
let previewJobLooksRun: Promise<JobLooks | null> | null = null;

async function loadJobLooks(): Promise<JobLooks | null> {
  const saved = await loadSavedJobLooks().catch(() => null);
  if (saved) return saved;
  if (process.env.VERCEL_ENV !== "preview" || !rmsConfigured()) return null;
  if (!previewJobLooksRun) {
    previewJobLooksRun = previewJobLooks().catch((err) => {
      console.warn("[catalog] preview job looks read failed:", (err as Error).message);
      previewJobLooksRun = null;
      return null;
    });
  }
  const run = previewJobLooksRun;
  try {
    after(() => run);
  } catch {
    /* outside a request (build): fine */
  }
  return Promise.race([run, new Promise<null>((r) => setTimeout(() => r(null), 1500))]);
}

/** Which hire departments suit each kind of job, best first. */
const LOOK_DEPTS: Record<string, string[]> = {
  Gala: ["styling", "production"],
  Seasonal: ["styling"],
  Corporate: ["styling", "production"],
  Activation: ["exhibition", "styling"],
  Exhibition: ["exhibition", "styling"],
  Production: ["production", "styling"],
  Theatre: ["production", "styling"],
};

/** Words in a job's title that point at a theme in the hire range. */
const LOOK_THEMES: [RegExp, string[]][] = [
  [/christmas|xmas|festive|winterfest|tree|carols/i, ["christmas", "tree", "bauble", "fairy", "wreath", "snow", "gift"]],
  [/tropical|summer|hawaii|island/i, ["tropical", "palm", "rattan", "cane", "bamboo", "tiki", "flamingo"]],
  [/hollywood|premiere|movie|oscar|red carpet/i, ["carpet", "bollard", "rope", "gold", "spotlight", "director"]],
  [/casino|royale|vegas/i, ["casino", "card", "roulette", "gold", "velvet"]],
  [/gatsby|20s|art deco/i, ["gatsby", "deco", "gold", "feather", "champagne"]],
  [/easter|spring|blossom|garden|valentine|wedding/i, ["flower", "floral", "blossom", "garden", "hedge", "white", "arch"]],
  [/halloween/i, ["halloween", "skull", "black", "candle"]],
  [/western|yeehaa|rodeo|country/i, ["hay", "barrel", "western", "timber", "wagon"]],
  [/golf|putt|sport|darts|fifa|500/i, ["turf", "grass", "golf", "game"]],
];

/**
 * Hire pieces for a job: its real Current RMS order when we can match one, otherwise
 * matching pieces from the range (same kind of event and theme, most hired first),
 * so every case study has things to shop.
 */
export async function jobLookProducts(slug: string, limit = 36): Promise<{ product: Product; qty: number; similar?: boolean }[]> {
  const live = rmsConfigured() || !!process.env.BLOB_READ_WRITE_TOKEN;
  const [looks, { products, categories }] = await Promise.all([live ? loadJobLooks() : Promise.resolve(null), getCatalog()]);
  const groupName = new Map(categories.map((c) => [c.slug, c.name]));
  const ok = (p: Product) => !isPart(p, groupName.get(p.category) ?? "");
  const lines = looks?.looks[slug];
  if (lines?.length) {
    const byId = new Map(products.map((p) => [p.id, p]));
    const out: { product: Product; qty: number }[] = [];
    for (const [id, qty] of lines) {
      const p = byId.get(id);
      if (!p || !ok(p)) continue;
      out.push({ product: p, qty });
      if (out.length >= limit) break;
    }
    if (out.length >= 4) return out;
  }
  return similarLook(slug, products, ok, Math.min(limit, 12));
}

function similarLook(slug: string, products: Product[], ok: (p: Product) => boolean, limit: number) {
  const job = JOBS.find((j) => j.slug === slug);
  if (!job) return [];
  const depts = LOOK_DEPTS[job.type] ?? ["styling"];
  const words = LOOK_THEMES.filter(([re]) => re.test(job.title)).flatMap(([, w]) => w);
  const score = (p: Product) => {
    const d = depts.indexOf(p.department);
    if (d < 0) return -1;
    const name = p.name.toLowerCase();
    const theme = words.some((w) => name.includes(w)) ? 100 : 0;
    return theme + (p.images.length ? 50 : 0) + (depts.length - d) * 10 + Math.log1p(p.orders ?? 0) * 5 + (p.price !== null ? 2 : 0);
  };
  const ranked = products
    .filter(ok)
    .map((p) => ({ p, s: score(p) }))
    .filter((x) => x.s >= 0)
    .sort((a, b) => b.s - a.s || a.p.name.localeCompare(b.p.name));
  // Spread the range: at most 2 from one group.
  const perGroup = new Map<string, number>();
  const out: { product: Product; qty: number; similar: true }[] = [];
  for (const { p } of ranked) {
    const n = perGroup.get(p.category) ?? 0;
    if (n >= 2) continue;
    perGroup.set(p.category, n + 1);
    out.push({ product: p, qty: 1, similar: true });
    if (out.length >= limit) break;
  }
  return out;
}
