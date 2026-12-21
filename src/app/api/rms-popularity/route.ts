import { NextResponse } from "next/server";
import { CATALOG_RULES } from "@/config/site";
import { fetchRawProducts, rmsConfigured, rmsGet } from "@/lib/rms/current-rms";

/**
 * Research only (review copies, never the live site): which hire products
 * appear most often on past Current RMS opportunities, overall and by event
 * month. READ ONLY: uses rmsGet, which can only send GET requests.
 *
 * Returns product-level counts only. No customer, venue, contact or price
 * details from opportunities leave this route.
 *
 *   ?probe=1            field names + totals, to check the API shape
 *   ?months=36          how far back to look (by event start date)
 *   ?from=1&to=40       page range of opportunities (100 per page)
 */

export const dynamic = "force-dynamic";
export const maxDuration = 300;

type Obj = Record<string, unknown>;
type OppPage = { opportunities: Obj[]; meta?: { total_row_count?: number } };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function get<T>(path: string): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await rmsGet<T>(path);
    } catch (err) {
      const msg = (err as Error).message;
      if (attempt < 4 && /\b(429|502|503|504)\b|timeout|aborted/i.test(msg)) {
        await sleep(3000 * (attempt + 1));
        continue;
      }
      throw err;
    }
  }
}

const str = (v: unknown) => (v == null ? "" : String(v));
const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export async function GET(req: Request) {
  if (process.env.VERCEL_ENV === "production") return NextResponse.json({ error: "Not available on the live site" }, { status: 404 });
  if (!rmsConfigured()) return NextResponse.json({ error: "Current RMS not configured" }, { status: 500 });

  const url = new URL(req.url);
  const months = Math.min(240, Math.max(1, num(url.searchParams.get("months")) || 36));
  const fromPage = Math.max(1, num(url.searchParams.get("from")) || 1);
  const toPage = Math.max(fromPage, num(url.searchParams.get("to")) || fromPage + 59);
  const since = new Date();
  since.setMonth(since.getMonth() - months);
  const sinceIso = since.toISOString().slice(0, 10);
  const started = Date.now();
  const fm = url.searchParams.get("filtermode");
  const fmq = fm ? `&filtermode=${encodeURIComponent(fm)}` : "";
  const dateField = url.searchParams.get("by") === "created" ? "created_at" : "starts_at";
  const dateq = url.searchParams.get("months") === "all" ? "" : `&q[${dateField}_gteq]=${sinceIso}`;

  try {
    if (url.searchParams.get("diag")) {
      const variants: [string, string][] = [
        ["no filters", ""],
        ["filtermode=all", "&filtermode=all"],
        ["filtermode=live", "&filtermode=live"],
        ["filtermode=inactive", "&filtermode=inactive"],
        ["filtermode=dead", "&filtermode=dead"],
        ["filtermode=postponed", "&filtermode=postponed"],
        ["filtermode=orders", "&filtermode=orders"],
        ["filtermode=quotations", "&filtermode=quotations"],
        ["filtermode=drafts", "&filtermode=drafts"],
        ["filtermode=all, starts in last 3y", `&filtermode=all&q[starts_at_gteq]=${sinceIso}`],
        ["filtermode=all, created in last 3y", `&filtermode=all&q[created_at_gteq]=${sinceIso}`],
        ["filtermode=all, no start date", "&filtermode=all&q[starts_at_null]=true"],
      ];
      const out: string[] = [];
      for (const [label, q] of variants) {
        try {
          const r = await get<OppPage>(`/opportunities?per_page=1&page=1${q}`);
          out.push(`${label}: ${r.meta?.total_row_count ?? "?"}`);
        } catch (e) {
          out.push(`${label}: error ${(e as Error).message}`);
        }
      }
      for (const [label, q] of [["oldest", "&filtermode=all&q[s]=created_at+asc"], ["newest", "&filtermode=all&q[s]=created_at+desc"]] as const) {
        try {
          const r = await get<OppPage>(`/opportunities?per_page=1&page=1${q}`);
          const o = r.opportunities?.[0] ?? {};
          out.push(`${label}: created ${str(o.created_at).slice(0, 10)}, starts ${str(o.starts_at).slice(0, 10)}, state ${str(o.state_name)}, status ${str(o.status_name)}`);
        } catch (e) {
          out.push(`${label}: error ${(e as Error).message}`);
        }
      }
      return new NextResponse(out.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
    }

    if (url.searchParams.get("probe")) {
      const page = await get<OppPage>(`/opportunities?per_page=25&page=1&include[]=opportunity_items&q[starts_at_gteq]=${sinceIso}`);
      const o = page.opportunities?.[0] ?? {};
      const items = (o.opportunity_items as Obj[] | undefined) ?? [];
      const states = new Map<string, number>();
      for (const op of page.opportunities ?? []) {
        const k = `${str(op.state)}:${str(op.state_name)} / ${str(op.status)}:${str(op.status_name)}`;
        states.set(k, (states.get(k) ?? 0) + 1);
      }
      return NextResponse.json({
        totalOpportunitiesSince: page.meta?.total_row_count,
        since: sinceIso,
        opportunityFields: Object.keys(o),
        itemsIncludedInList: Array.isArray(o.opportunity_items),
        itemFields: items[0] ? Object.keys(items[0]) : [],
        itemTypeSamples: items.slice(0, 8).map((i) => ({
          item_type: i.item_type,
          opportunity_item_type: i.opportunity_item_type,
          opportunity_item_type_name: i.opportunity_item_type_name,
          transaction_type: i.transaction_type,
          transaction_type_name: i.transaction_type_name,
        })),
        statesOnFirstPage: Object.fromEntries(states),
      });
    }

    type Stat = { id: string; name: string; opps: number; qty: number; byState: Record<string, number>; byMonth: number[]; last: string };
    const stats = new Map<string, Stat>();
    const oppsByMonth = Array(12).fill(0) as number[];
    const oppsByState: Record<string, number> = {};
    const itemKinds: Record<string, number> = {};
    let oppCount = 0;
    let total = 0;
    let page = fromPage;
    let fetchedItemsSeparately = 0;
    let stoppedEarly = false;

    for (; page <= toPage; page++) {
      if (Date.now() - started > 230_000) {
        stoppedEarly = true;
        break;
      }
      const data = await get<OppPage>(`/opportunities?per_page=100&page=${page}&include[]=opportunity_items${dateq}${fmq}&q[s]=id+asc`);
      total = data.meta?.total_row_count ?? total;
      const opps = data.opportunities ?? [];
      if (!opps.length) break;

      for (const o of opps) {
        if (Date.now() - started > 250_000) {
          stoppedEarly = true;
          break;
        }
        let items = o.opportunity_items as Obj[] | undefined;
        if (!Array.isArray(items)) {
          const one = await get<{ opportunity_items?: Obj[] }>(`/opportunities/${num(o.id)}/opportunity_items?per_page=100`);
          items = one.opportunity_items ?? [];
          fetchedItemsSeparately++;
        }
        oppCount++;
        const state = str(o.state_name) || str(o.state) || "?";
        oppsByState[state] = (oppsByState[state] ?? 0) + 1;
        const when = str(o.starts_at).slice(0, 10);
        const month = when ? new Date(when).getUTCMonth() : -1;
        if (month >= 0) oppsByMonth[month]++;

        const seen = new Set<string>();
        for (const it of items) {
          const kind = `${str(it.item_type)}|${str(it.opportunity_item_type_name || it.opportunity_item_type)}|${str(it.transaction_type_name || it.transaction_type)}`;
          itemKinds[kind] = (itemKinds[kind] ?? 0) + 1;
          if (str(it.item_type) !== "Product" || !it.item_id) continue;
          const id = str(it.item_id);
          const s: Stat = stats.get(id) ?? { id, name: str(it.name), opps: 0, qty: 0, byState: {}, byMonth: Array(12).fill(0) as number[], last: "" };
          s.qty += num(it.quantity);
          if (!seen.has(id)) {
            seen.add(id);
            s.opps++;
            s.byState[state] = (s.byState[state] ?? 0) + 1;
            if (month >= 0) s.byMonth[month]++;
            if (when > s.last) s.last = when;
          }
          stats.set(id, s);
        }
      }
      if (stoppedEarly) break;
    }

    // Product group and current price for each product, from the product list.
    const groupOf = new Map<string, { group: string; price: number | null; active: boolean }>();
    try {
      for (const p of await fetchRawProducts()) {
        groupOf.set(String(p.id), {
          group: str(p.product_group?.name).replace(/&amp;/g, "&"),
          price: num(p.rental_rate?.price) || null,
          active: p.active !== false,
        });
      }
    } catch {
      /* groups are a nice-to-have */
    }

    const hidden = (g: string) => CATALOG_RULES.excludedGroups.some((x) => g.toLowerCase().startsWith(x.toLowerCase()));
    const ord = (r: { byState: Record<string, number> }) => r.byState["Order"] ?? 0;
    const rows = [...stats.values()]
      .map((s) => ({ ...s, ...(groupOf.get(s.id) ?? { group: "?", price: null, active: false }) }))
      .filter((r) => url.searchParams.get("hidden") || !hidden(r.group))
      .sort((a, b) => ord(b) - ord(a) || b.opps - a.opps || b.qty - a.qty);

    const groups = new Map<string, { opps: number; products: number }>();
    for (const r of rows) {
      const g = groups.get(r.group) ?? { opps: 0, products: 0 };
      g.opps += r.opps;
      g.products++;
      groups.set(r.group, g);
    }

    if (url.searchParams.get("format") !== "json") {
      const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const lines: string[] = [];
      lines.push(`RMS POPULARITY ${dateq ? dateField + " since " + sinceIso : "all dates"} filtermode=${fm ?? "default"} | opps read ${oppCount} of ${total} | pages ${fromPage}-${page}${stoppedEarly ? " (STOPPED EARLY, run again with from=" + page + ")" : ""}`);
      lines.push(`STATES ${Object.entries(oppsByState).map(([k, v]) => `${k}=${v}`).join(", ")}`);
      lines.push(`EVENTS BY MONTH ${oppsByMonth.map((v, i) => `${M[i]} ${v}`).join(", ")}`);
      lines.push(`ITEM KINDS ${Object.entries(itemKinds).map(([k, v]) => `${k}=${v}`).join(", ")}`);
      lines.push("GROUPS (opps, products)");
      for (const [g, v] of [...groups.entries()].sort((a, b) => b[1].opps - a[1].opps).slice(0, 30)) lines.push(`${v.opps} ${v.products} ${g}`);
      lines.push("TOP SHOP PRODUCTS (orders, all jobs, qty, group, name, price, top months)");
      for (const r of rows.slice(0, 200)) {
        const peak = r.byMonth.map((v, i) => [v, i] as const).filter(([v]) => v > 0).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([v, i]) => `${M[i]}${v}`).join(" ");
        lines.push(`${ord(r)} ${r.opps} ${r.qty} | ${r.group} | ${r.name.slice(0, 60)} | ${r.price ?? "-"} | ${r.active ? "" : "INACTIVE "}${peak}`);
      }
      lines.push("TOP BY EVENT MONTH");
      for (let m = 0; m < 12; m++) {
        const best = rows.filter((r) => r.byMonth[m] > 0).sort((a, b) => b.byMonth[m] - a.byMonth[m]).slice(0, 12);
        lines.push(`${M[m]}: ${best.map((r) => `${r.name.slice(0, 40)} (${r.byMonth[m]})`).join("; ")}`);
      }
      return new NextResponse(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
    }

    return NextResponse.json({
      since: sinceIso,
      pages: { from: fromPage, lastRead: page, totalOpportunities: total, stoppedEarly },
      opportunitiesRead: oppCount,
      fetchedItemsSeparately,
      oppsByState,
      oppsByEventMonth: oppsByMonth,
      itemKinds,
      productsHired: rows.length,
      groups: [...groups.entries()].sort((a, b) => b[1].opps - a[1].opps).map(([g, v]) => ({ group: g, ...v })),
      top: rows.slice(0, 400),
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 503 });
  }
}
