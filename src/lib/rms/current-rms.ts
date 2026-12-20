import "server-only";
import { CATALOG_RULES } from "@/config/site";
import type { Catalog, Category, Department, Product } from "./types";

/**
 * Reads the online catalogue out of Current RMS (now OnRent Events).
 * Only the scheduled sync calls this, never a page, so a Current RMS
 * outage can't take the site down.
 *
 * READ ONLY. The site never changes anything in Current RMS: the only
 * request this file can make is a GET, and that is checked below.
 */

const BASE = process.env.CURRENT_RMS_BASE_URL ?? "https://api.current-rms.com/api/v1";
const PER_PAGE = 100;
const MAX_PAGES = 100; // 10,000 products; they have ~1,900

export function rmsConfigured() {
  return !!(process.env.CURRENT_RMS_SUBDOMAIN && process.env.CURRENT_RMS_API_KEY);
}

/** The one way this site talks to Current RMS. GET only, no request body, ever. */
export async function rmsGet<T>(path: string): Promise<T> {
  if (!path.startsWith("/")) throw new Error("Current RMS path must start with /");
  const init: RequestInit = {
    method: "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
    headers: {
      "X-SUBDOMAIN": process.env.CURRENT_RMS_SUBDOMAIN ?? "",
      "X-AUTH-TOKEN": process.env.CURRENT_RMS_API_KEY ?? "",
      Accept: "application/json",
    },
  };
  if (init.method !== "GET" || init.body) throw new Error("The site only reads from Current RMS.");
  const res = await fetch(`${BASE}${path}`, init);
  if (!res.ok) throw new Error(`Current RMS ${res.status} on ${path.split("?")[0]}`);
  return (await res.json()) as T;
}

/* ---------- Raw Current RMS shapes (only the fields we use) ---------- */

type RmsProduct = {
  id: number;
  name: string;
  description?: string | null;
  active?: boolean;
  accessory_only?: boolean;
  tag_list?: string[] | null;
  product_group?: { id: number; name: string } | null;
  product_group_id?: number | null;
  icon?: { url?: string | null; thumb_url?: string | null } | null;
  rental_rate?: { price?: string | number | null } | null;
  accessories?: { related_name?: string | null; quantity?: string | number | null }[] | null;
};

type RmsPage = {
  products: RmsProduct[];
  meta?: { total_row_count?: number; row_count?: number; page?: number; per_page?: number };
};

/* ---------- Mapping ---------- */

const lc = (x: string) => x.trim().toLowerCase();

export function slugify(x: string) {
  return x
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function departmentFor(groupName: string): Department {
  const words = ` ${lc(groupName).replace(/[^a-z0-9]+/g, " ")} `;
  for (const dept of ["production", "exhibition"] as const) {
    if (CATALOG_RULES.departmentByGroup[dept].some((w) => words.includes(` ${w} `))) return dept;
  }
  return "styling";
}

/** Tags like "theme:Hollywood" -> "Hollywood". */
function tagValues(tags: string[], prefix: string) {
  return tags
    .filter((t) => lc(t).startsWith(`${prefix}:`))
    .map((t) => t.slice(prefix.length + 1).trim())
    .filter(Boolean);
}

/** Sizes in names: "Arch 2400mm(h) x 1800mm(w)", "Lantern 300mm", "Drape 6m drop". */
function sizeFrom(name: string) {
  const m = name.match(/\d[\d.,]*\s?(mm|cm|m)\b.*$/i);
  return m ? m[0].trim() : undefined;
}

function priceFrom(p: RmsProduct): number | null {
  const n = Number(p.rental_rate?.price ?? 0);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}

export function mapProducts(raw: RmsProduct[], now = new Date(), opts = { requireWebTag: CATALOG_RULES.requireWebTag }): Catalog {
  const groups = new Map<string, Category>();
  const products: Product[] = [];
  const usedSlugs = new Set<string>();

  for (const p of raw) {
    if (p.active === false || p.accessory_only) continue;
    const tags = (p.tag_list ?? []).map((t) => t.trim()).filter(Boolean);
    if (opts.requireWebTag && !tags.some((t) => lc(t) === "web")) continue;

    const groupName = p.product_group?.name?.trim() || "Other";
    const category = slugify(groupName) || "other";
    if (!groups.has(category)) {
      groups.set(category, { slug: category, name: groupName, department: departmentFor(groupName), blurb: "" });
    }

    let slug = slugify(p.name) || `item-${p.id}`;
    if (usedSlugs.has(slug)) slug = `${slug}-${p.id}`;
    usedSlugs.add(slug);

    const image = p.icon?.url || p.icon?.thumb_url;
    const accessories = (p.accessories ?? [])
      .filter((a) => a.related_name)
      .map((a) => ({ name: a.related_name!, qty: Math.max(1, Number(a.quantity) || 1) }));

    products.push({
      id: String(p.id),
      slug,
      name: p.name.trim(),
      department: groups.get(category)!.department,
      category,
      description: p.description?.trim() || undefined,
      size: sizeFrom(p.name),
      price: priceFrom(p),
      themes: tagValues(tags, "theme"),
      colours: tagValues(tags, "colour"),
      tags,
      accessories: accessories.length ? accessories : undefined,
      images: image ? [image] : [],
      featured: tags.some((t) => lc(t) === "featured") || undefined,
    });
  }

  const used = new Set(products.map((p) => p.category));
  const categories = [...groups.values()].filter((g) => used.has(g.slug)).sort((a, b) => a.name.localeCompare(b.name));
  return { syncedAt: now.toISOString(), source: "current-rms", categories, products };
}

/* ---------- Fetch ---------- */

export async function fetchRawProducts(): Promise<RmsProduct[]> {
  const all: RmsProduct[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const qs = new URLSearchParams({
      page: String(page),
      per_page: String(PER_PAGE),
      "q[active_eq]": "true",
    });
    qs.append("include[]", "accessories");
    const data = await rmsGet<RmsPage>(`/products?${qs}`);
    const batch = data.products ?? [];
    all.push(...batch);
    const total = data.meta?.total_row_count;
    if (batch.length < PER_PAGE || (total != null && all.length >= total)) break;
  }
  return all;
}

export async function fetchCatalogFromRms(): Promise<Catalog> {
  return mapProducts(await fetchRawProducts());
}
