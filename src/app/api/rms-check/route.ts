import { NextResponse } from "next/server";
import { applyRules } from "@/lib/catalog";
import { fetchRawProducts, mapProducts, rmsConfigured } from "@/lib/rms/current-rms";

/**
 * Test read of Current RMS for review copies (Vercel preview deployments) only.
 * Reads, never writes, and saves nothing. Switched off on the live site.
 */

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET() {
  if (process.env.VERCEL_ENV === "production") return NextResponse.json({ error: "Not available on the live site" }, { status: 404 });
  if (!rmsConfigured()) return NextResponse.json({ error: "CURRENT_RMS_API_KEY / CURRENT_RMS_SUBDOMAIN not set for this deployment" }, { status: 500 });
  try {
    const raw = await fetchRawProducts();
    const all = mapProducts(raw, new Date(), { requireWebTag: false });
    const web = applyRules(mapProducts(raw));
    const first = raw[0] as Record<string, unknown> | undefined;
    const groups = new Map<string, number>();
    for (const p of all.products) groups.set(p.category, (groups.get(p.category) ?? 0) + 1);
    return NextResponse.json({
      ok: true,
      activeProductsInRms: raw.length,
      taggedWebForTheSite: web.products.length,
      withPrice: all.products.filter((p) => p.price != null).length,
      withPhoto: all.products.filter((p) => p.images.length).length,
      groups: all.categories.map((c) => `${c.name} (${c.department}): ${groups.get(c.slug) ?? 0}`),
      sampleProducts: all.products.slice(0, 5),
      rmsFieldNames: first ? Object.keys(first) : [],
      rmsFirstProductPricing: first ? { rental_rate: first.rental_rate, icon: first.icon, product_group: first.product_group, tag_list: first.tag_list } : null,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 503 });
  }
}
