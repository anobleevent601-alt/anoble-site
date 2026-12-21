import { rmsGet } from "@/lib/rms/current-rms";
import { rmsConfigured } from "@/lib/rms/current-rms";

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
        `/opportunities?per_page=100&page=${n}&filtermode=all&include[]=opportunity_items&include[]=member&q[starts_at_gteq]=2020-12-01&q[s]=id+asc`,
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
  const first = await page(1);
  const total = first.meta?.total_row_count ?? first.opportunities.length;
  const pages = Math.ceil(total / 100);
  const all: Obj[] = [...first.opportunities];
  let next = 2;
  const errors: string[] = [];
  const work = async () => {
    while (next <= pages) {
      const n = next++;
      try {
        all.push(...((await page(n)).opportunities ?? []));
      } catch (err) {
        errors.push(`page ${n}: ${(err as Error).message}`);
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, work));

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
    items: (Array.isArray(o.opportunity_items) ? (o.opportunity_items as Obj[]) : []).map((it) => ({
      productId: it.item_id,
      name: str(it.name),
      qty: Number(it.quantity) || 0,
      itemType: str(it.item_type),
      transaction: str(it.transaction_type_name ?? it.transaction_type),
      lineType: str(it.opportunity_item_type_name),
    })),
  }));
  return new Response(JSON.stringify({ exportedAt: new Date().toISOString(), total, got: jobs.length, errors, jobs }), {
    headers: { "Content-Type": "application/json", "Content-Disposition": 'attachment; filename="noble-job-orders.json"' },
  });
}
