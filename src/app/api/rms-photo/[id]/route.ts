import { NextResponse } from "next/server";
import { fetchProductPhotoUrl, rmsConfigured } from "@/lib/rms/current-rms";

/**
 * A product's Current RMS photo, until the sync copies photos to Blob.
 * RMS photo links expire after ~90 minutes, so this looks up a fresh link
 * (read only) and sends the image itself. Vercel's CDN keeps the response for
 * a day, so Current RMS is asked about each photo about once a day, not per visit.
 */
export const dynamic = "force-dynamic";

const DAY = 24 * 3600;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id) || !rmsConfigured()) return new NextResponse(null, { status: 404 });
  try {
    const url = await fetchProductPhotoUrl(id);
    if (!url) return new NextResponse(null, { status: 404, headers: { "Cache-Control": `public, s-maxage=${DAY}` } });
    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
    return new NextResponse(res.body, {
      headers: {
        "Content-Type": res.headers.get("content-type") ?? "image/jpeg",
        "Cache-Control": `public, max-age=${DAY}, s-maxage=${DAY}, stale-while-revalidate=${7 * DAY}`,
      },
    });
  } catch (err) {
    console.warn(`[rms-photo] ${id}:`, (err as Error).message);
    return new NextResponse(null, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
