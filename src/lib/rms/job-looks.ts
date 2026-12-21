import "server-only";
import { rmsGet } from "./current-rms";

/**
 * Shop the look for every job in the photo library: finds each job's Current
 * RMS order (by client words and event date) and keeps only the hire product
 * ids and quantities on it. READ ONLY (rmsGet only sends GET requests). Client
 * names are used to match and then dropped: nothing but product ids is saved.
 */

export type JobMatch = { slug: string; date: string; match: string };
export type JobLooks = { syncedAt: string; looks: Record<string, [string, number][]> };

type Obj = Record<string, unknown>;
type OppPage = { opportunities: Obj[] };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const str = (v: unknown) => (v == null ? "" : String(v));
const DAY = 86_400_000;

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

const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Date window a job's order must start in: a day ±7, a month ±10 days, or the year. */
function windowOf(date: string): [number, number] {
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const t = Date.parse(date);
    return [t - 7 * DAY, t + 7 * DAY];
  }
  if (/^\d{4}-\d{2}$/.test(date)) {
    const [y, m] = date.split("-").map(Number);
    return [Date.UTC(y, m - 1, 1) - 10 * DAY, Date.UTC(y, m, 1) + 10 * DAY];
  }
  const y = Number(date);
  return [Date.UTC(y, 0, 1), Date.UTC(y + 1, 0, 1)];
}

export async function fetchJobLooks(jobs: JobMatch[], { since = "2020-12-01", budgetMs = 270_000 } = {}): Promise<JobLooks> {
  const started = Date.now();
  const rules = jobs.map((j) => ({
    slug: j.slug,
    re: new RegExp(`(^|[^a-z0-9])(${j.match.split("|").map((t) => esc(t.trim().toLowerCase())).join("|")})([^a-z0-9]|$)`),
    win: windowOf(j.date),
  }));
  const acc = new Map<string, Map<string, number>>();

  for (let page = 1; page <= 300; page++) {
    if (Date.now() - started > budgetMs) throw new Error("Current RMS job read ran out of time");
    const data = await get<OppPage>(
      `/opportunities?per_page=100&page=${page}&filtermode=all&include[]=opportunity_items&include[]=member&q[starts_at_gteq]=${since}&q[s]=id+asc`,
    );
    const opps = data.opportunities ?? [];
    for (const o of opps) {
      const state = str(o.state_name);
      if (state !== "Order" && state !== "Quotation") continue;
      const t = Date.parse(str(o.starts_at));
      if (!t) continue;
      const member = (o.member ?? {}) as Obj;
      const text = `${str(o.subject)} ${str(member.name)} ${str(o.reference)}`.toLowerCase();
      const hits = rules.filter((r) => t >= r.win[0] && t <= r.win[1] && r.re.test(text));
      if (!hits.length) continue;
      const items = Array.isArray(o.opportunity_items) ? (o.opportunity_items as Obj[]) : [];
      for (const it of items) {
        if (str(it.item_type) !== "Product" || !it.item_id) continue;
        if (!/rental/i.test(str(it.transaction_type_name || it.transaction_type) || "rental")) continue;
        const qty = Math.max(1, Math.round(Number(it.quantity) || 1));
        for (const h of hits) {
          const m = acc.get(h.slug) ?? new Map<string, number>();
          m.set(str(it.item_id), Math.max(m.get(str(it.item_id)) ?? 0, qty));
          acc.set(h.slug, m);
        }
      }
    }
    if (opps.length < 100) break;
  }

  const looks: JobLooks["looks"] = {};
  for (const [slug, m] of acc) looks[slug] = [...m.entries()].sort((a, b) => b[1] - a[1]);
  return { syncedAt: new Date().toISOString(), looks };
}
