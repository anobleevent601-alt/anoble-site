import "server-only";
import { rmsGet } from "./current-rms";

/**
 * What gets ordered: product counts from past Current RMS jobs, used to rank
 * the hire shop. READ ONLY (rmsGet can only send GET requests) and product
 * level only: no customer, venue, contact or price details are kept.
 *
 * Current RMS lists only open jobs unless asked for filtermode=all, which
 * includes finished ones (3,234 jobs back to 2018 as of Dec 2026).
 */

export type ProductPopularity = {
  /** Confirmed orders this product was on, last 3 years. */
  o: number;
  /** Orders by event month, Jan..Dec. */
  m: number[];
  /** Product ids most often on the same orders, best first. */
  w: string[];
};

export type Popularity = {
  syncedAt: string;
  since: string;
  orders: number;
  products: Record<string, ProductPopularity>;
};

type Obj = Record<string, unknown>;
type OppPage = { opportunities: Obj[]; meta?: { total_row_count?: number } };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const str = (v: unknown) => (v == null ? "" : String(v));

async function get<T>(path: string): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await rmsGet<T>(path);
    } catch (err) {
      if (attempt < 4 && /\b(429|502|503|504)\b|timeout|aborted/i.test((err as Error).message)) {
        await sleep(3000 * (attempt + 1));
        continue;
      }
      throw err;
    }
  }
}

export async function fetchPopularity({ months = 36, budgetMs = 240_000 } = {}): Promise<Popularity> {
  const started = Date.now();
  const since = new Date();
  since.setMonth(since.getMonth() - months);
  const sinceIso = since.toISOString().slice(0, 10);

  const orders = new Map<string, { o: number; m: number[] }>();
  const pairs = new Map<string, Map<string, number>>();
  let orderCount = 0;

  for (let page = 1; page <= 200; page++) {
    if (Date.now() - started > budgetMs) throw new Error("Current RMS order history read ran out of time");
    const data = await get<OppPage>(
      `/opportunities?per_page=100&page=${page}&filtermode=all&include[]=opportunity_items&q[starts_at_gteq]=${sinceIso}&q[s]=id+asc`,
    );
    const opps = data.opportunities ?? [];
    for (const o of opps) {
      if (str(o.state_name) !== "Order") continue;
      const items = Array.isArray(o.opportunity_items) ? (o.opportunity_items as Obj[]) : [];
      const month = str(o.starts_at) ? new Date(str(o.starts_at)).getUTCMonth() : -1;
      const ids = [
        ...new Set(
          items
            .filter((it) => str(it.item_type) === "Product" && it.item_id && /rental/i.test(str(it.transaction_type_name || it.transaction_type) || "rental"))
            .map((it) => str(it.item_id)),
        ),
      ];
      if (!ids.length) continue;
      orderCount++;
      for (const id of ids) {
        const s = orders.get(id) ?? { o: 0, m: Array(12).fill(0) as number[] };
        s.o++;
        if (month >= 0) s.m[month]++;
        orders.set(id, s);
      }
      // Hired-together counts. Cap very large jobs so one huge build doesn't dominate.
      if (ids.length <= 80) {
        for (const a of ids) {
          const row = pairs.get(a) ?? new Map<string, number>();
          for (const b of ids) if (a !== b) row.set(b, (row.get(b) ?? 0) + 1);
          pairs.set(a, row);
        }
      }
    }
    if (opps.length < 100) break;
  }

  const products: Record<string, ProductPopularity> = {};
  for (const [id, s] of orders) {
    const w = [...(pairs.get(id) ?? new Map<string, number>()).entries()]
      .filter(([, n]) => n >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([x]) => x);
    products[id] = { o: s.o, m: s.m, w };
  }
  return { syncedAt: new Date().toISOString(), since: sinceIso, orders: orderCount, products };
}
