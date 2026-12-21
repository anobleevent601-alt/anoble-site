import { activeMoments, KITS, MOMENTS, PART_GROUPS, PART_WORDS, PICKS, type Moment } from "@/config/merch";
import type { Category, Product } from "@/lib/rms/types";

/**
 * Hire shop ranking and merchandising helpers. Pure functions, safe on the
 * server and in the browser. See "Hire shop merchandising plan".
 */

/** Lower case, "&" as "and", punctuation to spaces, single spaced. */
export function norm(x: string) {
  return ` ${x
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&amp;|&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;
}

const has = (text: string, word: string) => text.includes(norm(word));

function textOf(p: Product, groupName = "") {
  return norm(`${p.name} ${groupName} ${p.themes.join(" ")}`);
}

export function matchesMoment(p: Product, groupName: string, m: Moment) {
  const t = textOf(p, groupName);
  return p.themes.some((x) => norm(x) === norm(m.name)) || m.words.some((w) => has(t, w));
}

export function isPart(p: Product, groupName = "") {
  const t = norm(p.name);
  return PART_GROUPS.some((g) => norm(groupName) === norm(g)) || PART_WORDS.some((w) => has(t, w));
}

const picked = new Set(PICKS.map(norm));

function brisbaneMonth(now: Date) {
  return Number(now.toLocaleDateString("en-CA", { timeZone: "Australia/Brisbane" }).slice(5, 7)) - 1;
}

export type Ranked = {
  /** Products in Featured order (best first, range spread across groups at the top). */
  products: Product[];
  /** Ids that get the "Often hired" label (top 10% by orders, parts left out). */
  often: string[];
};

/**
 * Featured order. Points: confirmed orders (35), ordered for this and next
 * month in past years (20), matches a live moment (up to 20), hand-picked
 * (15), price shown (10). No photo sinks an item; parts and services go last.
 */
export function rankProducts(products: Product[], categories: Category[], now = new Date()): Ranked {
  const groupName = new Map(categories.map((c) => [c.slug, c.name]));
  const live = activeMoments(now);
  const cm = brisbaneMonth(now);
  const nm = (cm + 1) % 12;
  const part = new Map(products.map((p) => [p.id, isPart(p, groupName.get(p.category))]));

  const real = products.filter((p) => !part.get(p.id));
  const maxO = Math.max(1, ...real.map((p) => p.orders ?? 0));
  const season = (p: Product) => (p.ordersByMonth ? p.ordersByMonth[cm] + p.ordersByMonth[nm] : 0);
  const maxSeason = Math.max(1, ...real.map(season));

  const score = (p: Product) => {
    if (part.get(p.id)) return -1000 + (p.orders ?? 0) / 1000;
    const g = groupName.get(p.category) ?? "";
    let s = 0;
    if (p.orders) s += (35 * Math.log1p(p.orders)) / Math.log1p(maxO);
    s += (20 * season(p)) / maxSeason;
    const m = live.find((x) => matchesMoment(p, g, x));
    if (m) s += (20 * m.weight) / 3;
    if (picked.has(norm(p.name)) || p.featured) s += 15;
    if (p.price !== null) s += 10;
    if (!p.images.length) s -= 40;
    return s;
  };

  const scored = products.map((p) => ({ p, s: score(p) })).sort((a, b) => b.s - a.s || a.p.name.localeCompare(b.p.name));

  // Spread the range: at most 3 from one group in the first 12.
  const top: Product[] = [];
  const rest: Product[] = [];
  const perGroup = new Map<string, number>();
  for (const { p, s } of scored) {
    const n = perGroup.get(p.category) ?? 0;
    if (top.length < 12 && n < 3 && s > -500) {
      top.push(p);
      perGroup.set(p.category, n + 1);
    } else rest.push(p);
  }

  const withOrders = real.filter((p) => (p.orders ?? 0) >= 3).sort((a, b) => (b.orders ?? 0) - (a.orders ?? 0));
  const often = withOrders.slice(0, Math.max(1, Math.ceil(real.filter((p) => p.orders).length * 0.1))).map((p) => p.id);

  // Items held back by the group cap come straight after the top 12, still before parts.
  return { products: [...top, ...rest], often: withOrders.length ? often : [] };
}

/** Moments that have enough matching stock to be worth a filter, most important and live first. */
export function momentsWithStock(products: Product[], categories: Category[], now = new Date()) {
  const groupName = new Map(categories.map((c) => [c.slug, c.name]));
  const live = new Set(activeMoments(now).map((m) => m.id));
  return MOMENTS.map((m) => ({ ...m, live: live.has(m.id), count: products.filter((p) => matchesMoment(p, groupName.get(p.category) ?? "", m)).length }))
    .filter((m) => m.count >= 3)
    .sort((a, b) => Number(b.live) - Number(a.live) || b.weight - a.weight);
}

export type Kit = { id: string; name: string; blurb: string; lines: { product: Product; qty: number }[]; total: number | null; image?: string };

/** Kits from config, matched to live stock by name. A kit needs at least 2 of its items in stock to show. */
export function resolveKits(products: Product[]): Kit[] {
  const byName = products.map((p) => ({ p, n: norm(p.name) }));
  const find = (name: string) => {
    const n = norm(name);
    return byName.find((x) => x.n === n)?.p ?? byName.filter((x) => x.n.startsWith(n.trimEnd())).sort((a, b) => a.n.length - b.n.length)[0]?.p;
  };
  return KITS.flatMap((k) => {
    const lines = k.items.flatMap((i) => {
      const product = find(i.name);
      return product ? [{ product, qty: i.qty }] : [];
    });
    if (lines.length < 2) return [];
    const priced = lines.every((l) => l.product.price !== null);
    const total = priced ? lines.reduce((a, l) => a + (l.product.price ?? 0) * l.qty, 0) : null;
    const image = lines.find((l) => l.product.images[0] && !isPart(l.product))?.product.images[0] ?? lines.find((l) => l.product.images[0])?.product.images[0];
    return [{ id: k.id, name: k.name, blurb: k.blurb, lines, total, image }];
  });
}
