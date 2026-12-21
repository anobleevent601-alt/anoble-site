import { head, put } from "@vercel/blob";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { applyRules, SNAPSHOT_PATH } from "@/lib/catalog";
import { copyImagesToBlob, fetchCatalogFromRms, fetchRawProducts, mapProducts, rmsConfigured } from "@/lib/rms/current-rms";
import type { Catalog } from "@/lib/rms/types";

/**
 * Copies the catalogue from Current RMS into Vercel Blob.
 * Runs on the schedule in vercel.json, or by hand:
 *   curl -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/sync-catalog
 * Any failure leaves the last good copy in place.
 * Add ?dry=1 to see what would be saved (counts and a few products) without saving anything.
 */

export const maxDuration = 300;

export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!rmsConfigured()) return NextResponse.json({ skipped: "Current RMS API key not set; site uses the sample catalogue." });

  if (new URL(req.url).searchParams.get("dry") === "1") {
    try {
      const raw = await fetchRawProducts();
      const mapped = applyRules(mapProducts(raw));
      return NextResponse.json({
        dryRun: true,
        activeInRms: raw.length,
        taggedWebAndShown: mapped.products.length,
        categories: mapped.categories.map((c) => `${c.name} (${c.department})`),
        sample: mapped.products.slice(0, 5),
        rawSample: raw.slice(0, 2),
      });
    } catch (err) {
      return NextResponse.json({ dryRun: true, error: (err as Error).message }, { status: 503 });
    }
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ skipped: "Vercel Blob not connected." });

  let fresh: Catalog;
  try {
    fresh = applyRules(await fetchCatalogFromRms());
  } catch (err) {
    console.error("[sync] Current RMS unavailable, keeping last good copy:", (err as Error).message);
    return NextResponse.json({ kept: "last good copy", error: (err as Error).message }, { status: 503 });
  }

  // Sanity check: never replace a good copy with an empty or badly shrunken one.
  let previousCount = 0;
  try {
    const meta = await head(SNAPSHOT_PATH);
    const prev = (await (await fetch(meta.url, { cache: "no-store" })).json()) as Catalog;
    previousCount = prev.products?.length ?? 0;
  } catch {
    /* no previous copy yet */
  }
  if (fresh.products.length === 0 || (previousCount > 50 && fresh.products.length < previousCount * 0.5)) {
    console.error(`[sync] refused: ${fresh.products.length} products vs ${previousCount} before`);
    return NextResponse.json({ kept: "last good copy", reason: "product count dropped too far" }, { status: 409 });
  }

  // Photos: Current RMS links expire, so keep our own copies.
  fresh = await copyImagesToBlob(fresh);

  await put(SNAPSHOT_PATH, JSON.stringify(fresh), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
  });
  revalidateTag("catalog", "max");
  revalidatePath("/", "layout");

  return NextResponse.json({ saved: fresh.products.length, syncedAt: fresh.syncedAt });
}
