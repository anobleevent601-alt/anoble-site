import { put } from "@vercel/blob";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { JOB_LOOKS_PATH, jobMatches } from "@/lib/catalog";
import { rmsConfigured } from "@/lib/rms/current-rms";
import { fetchJobLooks } from "@/lib/rms/job-looks";

/**
 * Weekly: matches each job in the photo library to its Current RMS order and
 * saves the hire product ids on it (nothing else) for "Shop the look". READ
 * ONLY in Current RMS. Any failure keeps the last saved copy. By hand:
 *   curl -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/sync-job-looks
 */

export const maxDuration = 300;

export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!rmsConfigured()) return NextResponse.json({ skipped: "Current RMS API key not set." });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ skipped: "Vercel Blob not connected." });
  try {
    const data = await fetchJobLooks(jobMatches());
    const matched = Object.keys(data.looks).length;
    if (matched < 10) return NextResponse.json({ kept: "last saved copy", reason: `only ${matched} jobs matched` }, { status: 409 });
    await put(JOB_LOOKS_PATH, JSON.stringify(data), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60,
    });
    revalidateTag("job-looks", "max");
    return NextResponse.json({ saved: matched, of: jobMatches().length });
  } catch (err) {
    console.error("[job-looks] Current RMS read failed, keeping last copy:", (err as Error).message);
    return NextResponse.json({ kept: "last saved copy", error: (err as Error).message }, { status: 503 });
  }
}
