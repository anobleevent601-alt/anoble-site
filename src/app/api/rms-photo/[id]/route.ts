import { NextResponse } from "next/server";
import { previewPhotoUrl } from "@/lib/catalog";

/** Review copies only: sends the browser to the product's current Current RMS photo (those links expire). */
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (process.env.VERCEL_ENV !== "preview") return new NextResponse(null, { status: 404 });
  const url = await previewPhotoUrl((await params).id);
  if (!url) return new NextResponse(null, { status: 404 });
  return NextResponse.redirect(url, { status: 302, headers: { "Cache-Control": "private, max-age=1800" } });
}
