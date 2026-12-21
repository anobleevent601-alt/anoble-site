import { previewJobLooks } from "@/lib/catalog";
import { fetchRawProducts, rmsConfigured } from "@/lib/rms/current-rms";

/**
 * Review copies only: one JSON download for matching shop the look by eye.
 * Every active hire product (id, name, group, small photo) plus the product
 * ids and quantities on each job's matched Current RMS order. Reads Current
 * RMS (GET only), changes nothing, and holds no customer contact details.
 */

export const dynamic = "force-dynamic";
export const maxDuration = 300;

async function thumb(url: string | null | undefined): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 120_000) return null;
    return `data:${res.headers.get("content-type") ?? "image/jpeg"};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET() {
  if (process.env.VERCEL_ENV === "production") return new Response("Not found", { status: 404 });
  if (!rmsConfigured()) return new Response("Current RMS is not set up for this deployment", { status: 500 });
  const started = Date.now();
  const [raw, looks] = await Promise.all([fetchRawProducts(), previewJobLooks().catch(() => null)]);

  const products: { id: number; name: string; group: string; hasPhoto: boolean; photo: string | null }[] = [];
  let i = 0;
  const work = async () => {
    while (i < raw.length) {
      const p = raw[i++];
      const url = p.icon?.thumb_url || p.icon?.url;
      const photo = Date.now() - started < 240_000 ? await thumb(url) : null;
      products.push({ id: p.id, name: p.name, group: p.product_group?.name ?? "", hasPhoto: !!url, photo });
    }
  };
  await Promise.all(Array.from({ length: 24 }, work));
  products.sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name));

  const body = JSON.stringify({ exportedAt: new Date().toISOString(), products, jobOrders: looks?.looks ?? null });
  return new Response(body, {
    headers: { "Content-Type": "application/json", "Content-Disposition": 'attachment; filename="noble-shop-the-look-data.json"' },
  });
}
