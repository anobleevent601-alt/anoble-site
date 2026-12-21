import { put } from "@vercel/blob";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { POPULARITY_PATH } from "@/lib/catalog";
import { rmsConfigured } from "@/lib/rms/current-rms";
import { fetchPopularity } from "@/lib/rms/popularity";

/**
 * Weekly: reads which products are on confirmed Current RMS orders (last 3
 * years, product counts only) and saves them to Vercel Blob for the hire
 * shop's Featured order. READ ONLY in Current RMS. Any failure keeps the
 * last saved copy. By hand:
 *   curl -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/sync-popularity
 */

export const maxDuration = 300;

export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!rmsConfigured()) return NextResponse.json({ skipped: "Current RMS API key not set." });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ skipped: "Vercel Blob not connected." });

  try {
    const pop = await fetchPopularity();
    if (pop.orders < 50) return NextResponse.json({ kept: "last saved copy", reason: `only ${pop.orders} orders read` }, { status: 409 });
    await put(POPULARITY_PATH, JSON.stringify(pop), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60,
    });
    revalidateTag("popularity", "max");
    return NextResponse.json({ saved: Object.keys(pop.products).length, orders: pop.orders, since: pop.since });
  } catch (err) {
    console.error("[popularity] Current RMS read failed, keeping last copy:", (err as Error).message);
    return NextResponse.json({ kept: "last saved copy", error: (err as Error).message }, { status: 503 });
  }
}
