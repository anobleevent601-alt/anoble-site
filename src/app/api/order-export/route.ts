import { JOBS } from "@/data/jobs";
import { rmsConfigured, rmsGet } from "@/lib/rms/current-rms";

/**
 * Review copies only: every Current RMS job since Dec 2020 as one JSON download
 * (subject, client name, dates, status, and the hire lines on it) so shop the
 * look can be matched to the right order. GET only, changes nothing, and holds
 * no contact details (no emails, phones or addresses).
 */

export const dynamic = "force-dynamic";
export const maxDuration = 300;

type Obj = Record<string, unknown>;
const str = (v: unknown) => (v == null ? "" : String(v));

async function page(n: number) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await rmsGet<{ opportunities: Obj[]; meta?: { total_row_count?: number } }>(
        `/opportunities?per_page=100&page=${n}&filtermode=all&include[]=member&q[starts_at_gteq]=2020-12-01&q[s]=id+asc`,
      );
    } catch (err) {
      if (attempt < 4) {
        await new Promise((r) => setTimeout(r, 3000 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
}

export async function GET() {
  if (process.env.VERCEL_ENV === "production") return new Response("Not found", { status: 404 });
  if (!rmsConfigured()) return new Response("Current RMS is not set up for this deployment", { status: 500 });
  const started = Date.now();
  // Page through every job header until an empty page (the API caps per_page).
  const all: Obj[] = [];
  const errors: string[] = [];
  let n = 1;
  let done = false;
  const work = async () => {
    while (!done) {
      const k = n++;
      try {
        const batch = (await page(k)).opportunities ?? [];
        if (!batch.length) done = true;
        all.push(...batch);
      } catch (err) {
        errors.push(`page ${k}: ${(err as Error).message}`);
        if (k > 400) done = true;
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, work));
  const total = all.length;

  // Match photo-library jobs to orders by client words and event date.
  const DAY = 86_400_000;
  const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const win = (date: string): [number, number] => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return [Date.parse(date) - 7 * DAY, Date.parse(date) + 7 * DAY];
    if (/^\d{4}-\d{2}$/.test(date)) {
      const [y, m] = date.split("-").map(Number);
      return [Date.UTC(y, m - 1, 1) - 10 * DAY, Date.UTC(y, m, 1) + 10 * DAY];
    }
    const y = Number(date);
    return [Date.UTC(y, 0, 1) - 30 * DAY, Date.UTC(y + 1, 0, 1) + 30 * DAY];
  };
  const rules = JOBS.map((j) => ({
    slug: j.slug,
    re: new RegExp(`(^|[^a-z0-9])(${j.match.split("|").map((t) => esc(t.trim().toLowerCase())).join("|")})([^a-z0-9]|$)`),
    w: win(j.date),
  }));
  const matches: Record<string, number[]> = {};
  for (const o of all) {
    const t = Date.parse(str(o.starts_at));
    if (!t) continue;
    const text = `${str(o.subject)} ${str(((o.member ?? {}) as Obj).name)} ${str(o.reference)}`.toLowerCase();
    for (const r of rules) if (t >= r.w[0] && t <= r.w[1] && r.re.test(text)) (matches[r.slug] ??= []).push(Number(o.id));
  }

  // Hire lines for the matched jobs only.
  const ids = [...new Set(Object.values(matches).flat())];
  const items: Record<number, Obj[]> = {};
  let q = 0;
  const work2 = async () => {
    while (q < ids.length && Date.now() - started < 270_000) {
      const id = ids[q++];
      try {
        const o = (await rmsGet<{ opportunity: Obj }>(`/opportunities/${id}?include[]=opportunity_items`)).opportunity;
        items[id] = Array.isArray(o.opportunity_items) ? (o.opportunity_items as Obj[]) : [];
      } catch (err) {
        errors.push(`job ${id}: ${(err as Error).message}`);
      }
    }
  };
  await Promise.all(Array.from({ length: 6 }, work2));

  const jobs = all.map((o) => ({
    id: o.id,
    number: str(o.number),
    subject: str(o.subject),
    reference: str(o.reference),
    client: str(((o.member ?? {}) as Obj).name),
    state: str(o.state_name),
    status: str(o.status_name),
    starts: str(o.starts_at),
    ends: str(o.ends_at),
    items: (items[Number(o.id)] ?? []).map((it) => ({
      productId: it.item_id,
      name: str(it.name),
      qty: Number(it.quantity) || 0,
      itemType: str(it.item_type),
      transaction: str(it.transaction_type_name ?? it.transaction_type),
      lineType: str(it.opportunity_item_type_name),
    })),
  }));
  return new Response(JSON.stringify({ exportedAt: new Date().toISOString(), total, matched: ids.length, withItems: Object.keys(items).length, errors: errors.slice(0, 50), matches, jobs }), {
    headers: { "Content-Type": "application/json", "Content-Disposition": 'attachment; filename="noble-job-orders.json"' },
  });
}
