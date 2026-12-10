import { NextResponse } from "next/server";
import { rms } from "@/lib/rms";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(req: Request) {
  const u = new URL(req.url);
  const ids = (u.searchParams.get("ids") ?? "").split(",").filter(Boolean).slice(0, 200);
  const start = u.searchParams.get("start") ?? "";
  const end = u.searchParams.get("end") ?? "";
  if (!ids.length || !ISO.test(start) || !ISO.test(end) || start > end) {
    return NextResponse.json({ error: "ids, start and end are required" }, { status: 400 });
  }
  const list = await rms().getAvailability(ids, { start, event: start, end });
  return NextResponse.json(list, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } });
}
