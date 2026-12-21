import "server-only";
import sharp from "sharp";
import { applyRules } from "@/lib/catalog";
import { fetchRawProducts, mapProducts, type RmsProduct } from "./current-rms";

/**
 * Photo audit for review copies: looks at every product photo that would show
 * in the hire shop and sorts them into what needs fixing. Read only.
 */

export type Issue = "missing" | "white" | "light" | "dark" | "busy" | "colour" | "low-res" | "duplicate-photo" | "duplicate-name";

export const ISSUE_INFO: Record<Issue, { title: string; note: string; ok?: boolean }> = {
  white: { title: "Good: white background", note: "Blends into the tile. No action.", ok: true },
  light: { title: "Light grey or off-white background", note: "Shows as a faint box. Fine for now, reshoot when convenient." },
  dark: { title: "Black or dark background", note: "Shows as a dark box. Reshoot on white." },
  busy: { title: "Busy background (event, room, wall, floor)", note: "Hard to see the item. Reshoot on white, or use as an extra 'at an event' photo." },
  colour: { title: "Plain coloured background", note: "Shows as a coloured box. Reshoot on white." },
  "low-res": { title: "Small or low-resolution photo", note: "Under 600px on the long side, looks soft on big screens." },
  "duplicate-photo": { title: "Same photo on more than one product", note: "Check these are really different items." },
  "duplicate-name": { title: "Products with the same name", note: "Possible duplicates in Current RMS." },
  missing: { title: "No photo", note: "Needs a photo." },
};

export type AuditRow = {
  id: string;
  name: string;
  group: string;
  thumb: string | null;
  width?: number;
  height?: number;
  background?: Issue;
  issues: Issue[];
  dupWith?: string[];
};

/** Width and height from the first bytes of a JPEG or PNG (no full download). */
function headerSize(buf: Buffer): { width: number; height: number } | null {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const m = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      i += 2 + len;
    }
  }
  return null;
}

async function originalSize(url: string) {
  try {
    const res = await fetch(url, { headers: { Range: "bytes=0-65535" }, signal: AbortSignal.timeout(15_000) });
    const buf = Buffer.from(await res.arrayBuffer());
    return headerSize(buf) ?? (await sharp(buf).metadata().then((m) => (m.width ? { width: m.width, height: m.height ?? 0 } : null)).catch(() => null));
  } catch {
    return null;
  }
}

/** Background type from the outer ring of the photo, plus a 64-bit average hash for duplicates. */
async function analyse(url: string) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const img = sharp(Buffer.from(await res.arrayBuffer())).flatten({ background: "#ffffff" });
  const N = 48;
  const { data } = await img.clone().resize(N, N, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const ring: number[][] = [];
  const edge = 4;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      if (x >= edge && x < N - edge && y >= edge && y < N - edge) continue;
      const o = (y * N + x) * 3;
      ring.push([data[o], data[o + 1], data[o + 2]]);
    }
  const lum = ring.map(([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b);
  const mean = lum.reduce((a, b) => a + b, 0) / lum.length;
  const sd = Math.sqrt(lum.reduce((a, b) => a + (b - mean) ** 2, 0) / lum.length);
  const sat = ring.reduce((a, [r, g, b]) => a + (Math.max(r, g, b) - Math.min(r, g, b)), 0) / ring.length;
  const nearWhite = lum.filter((l) => l > 235).length / lum.length;

  let background: Issue;
  if (nearWhite > 0.85) background = "white";
  else if (mean < 70 && sd < 40) background = "dark";
  else if (sd > 28) background = "busy";
  else if (sat > 35) background = "colour";
  else if (mean > 185) background = "light";
  else if (mean < 110) background = "dark";
  else background = "busy";

  const { data: g } = await img.clone().resize(8, 8, { fit: "fill" }).grayscale().raw().toBuffer({ resolveWithObject: true });
  const avg = g.reduce((a, b) => a + b, 0) / g.length;
  let hash = 0n;
  for (const v of g) hash = (hash << 1n) | (v > avg ? 1n : 0n);
  return { background, hash };
}

const bits = (x: bigint) => { let c = 0; while (x) { c += Number(x & 1n); x >>= 1n; } return c; };

async function pool<T, R>(items: T[], n: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}

export async function runPhotoAudit(): Promise<{ at: string; rows: AuditRow[] }> {
  const raw = await fetchRawProducts();
  const shown = new Set(applyRules(mapProducts(raw)).products.map((p) => p.id));
  const items = raw.filter((p) => shown.has(String(p.id)));
  const groupOf = (p: RmsProduct) => (p.product_group?.name ?? "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

  const hashes = new Map<string, bigint>();
  const rows = await pool(items, 16, async (p): Promise<AuditRow> => {
    const row: AuditRow = { id: String(p.id), name: p.name.replace(/&amp;/g, "&").trim(), group: groupOf(p), thumb: p.icon?.thumb_url ?? p.icon?.url ?? null, issues: [] };
    const original = p.icon?.url;
    if (!original) return { ...row, issues: ["missing"] };
    try {
      const [size, a] = await Promise.all([originalSize(original), analyse(p.icon?.thumb_url || original)]);
      if (size) Object.assign(row, size);
      row.background = a.background;
      if (a.background !== "white") row.issues.push(a.background);
      if (size && Math.max(size.width, size.height) < 600) row.issues.push("low-res");
      hashes.set(row.id, a.hash);
    } catch {
      row.issues.push("missing");
    }
    return row;
  });

  // Same photo on different products (hashes within 3 bits).
  const ids = [...hashes.keys()];
  const byId = new Map(rows.map((r) => [r.id, r]));
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++) {
      if (bits(hashes.get(ids[i])! ^ hashes.get(ids[j])!) > 3) continue;
      for (const [a, b] of [[ids[i], ids[j]], [ids[j], ids[i]]]) {
        const r = byId.get(a)!;
        if (!r.issues.includes("duplicate-photo")) r.issues.push("duplicate-photo");
        (r.dupWith ??= []).push(byId.get(b)!.name);
      }
    }
  const names = new Map<string, AuditRow[]>();
  for (const r of rows) names.set(r.name.toLowerCase(), [...(names.get(r.name.toLowerCase()) ?? []), r]);
  for (const list of names.values()) if (list.length > 1) for (const r of list) r.issues.push("duplicate-name");

  return { at: new Date().toISOString(), rows };
}
