import { NextResponse } from "next/server";
import { z } from "zod";
import { toCartProductServer } from "@/lib/cart";
import { getProductsById } from "@/lib/catalog";
import { deleteDraft, draftsEnabled, readDraft, saveDraft, validId } from "@/lib/drafts";

const Body = z.object({
  id: z.string().uuid().optional(),
  email: z.email(),
  name: z.string().trim().max(120).optional(),
  lines: z.array(z.object({ id: z.string().max(40), qty: z.number().int().min(1).max(999) })).min(1).max(200),
});

/** Save (or update) an unfinished quote so we can send one reminder. */
export async function POST(req: Request) {
  if (!draftsEnabled()) return NextResponse.json({ skipped: true });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 422 });
  const now = new Date().toISOString();
  const prev = parsed.data.id ? await readDraft(parsed.data.id) : null;
  const id = prev?.id ?? crypto.randomUUID();
  await saveDraft({
    id,
    email: parsed.data.email,
    name: parsed.data.name,
    lines: parsed.data.lines,
    createdAt: prev?.createdAt ?? now,
    updatedAt: now,
    remindedAt: prev?.remindedAt,
  });
  return NextResponse.json({ id });
}

/** Restore link from the reminder email: /quote?restore=<id>. */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (!validId(id) || !draftsEnabled()) return NextResponse.json({ lines: [] });
  const d = await readDraft(id);
  if (!d) return NextResponse.json({ lines: [] });
  const products = await getProductsById(d.lines.map((l) => l.id));
  const lines = d.lines
    .map((l) => {
      const p = products.find((x) => x.id === l.id);
      return p ? { product: toCartProductServer(p), qty: l.qty } : null;
    })
    .filter(Boolean);
  return NextResponse.json({ lines, email: d.email, name: d.name });
}

/** Customer unticked the reminder box. */
export async function DELETE(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (validId(id) && draftsEnabled()) await deleteDraft(id);
  return NextResponse.json({ ok: true });
}
