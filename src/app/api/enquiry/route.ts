import { NextResponse } from "next/server";
import { z } from "zod";
import { sendEmail, teamInbox } from "@/lib/notify";
import { rms } from "@/lib/rms";

/** Production enquiries (shortlist, no prices) and general "start a project" briefs. */
const Body = z.object({
  contact: z.object({ name: z.string().trim().min(2).max(120), email: z.email(), phone: z.string().max(40).optional() }),
  eventDate: z.string().max(20).optional(),
  venue: z.string().max(300).optional(),
  setting: z.string().max(40).optional(),
  power: z.string().max(60).optional(),
  notes: z.string().max(3000).optional(),
  productIds: z.array(z.string().max(40)).max(100).default([]),
  kind: z.enum(["production", "project"]).default("production"),
  budget: z.string().max(60).optional(),
  website: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please check the form: some details are missing." }, { status: 422 });
  const { website, kind, budget, ...d } = parsed.data;
  if (website) return NextResponse.json({ reference: "WEB-0000" });

  const result = await rms().createProductionEnquiry({
    contact: d.contact,
    eventDate: d.eventDate ?? "",
    venue: d.venue ?? "",
    setting: d.setting ?? "",
    power: d.power ?? "",
    notes: [budget ? `Budget: ${budget}` : "", d.notes ?? ""].filter(Boolean).join("\n"),
    productIds: d.productIds,
  });
  const items = d.productIds.length ? (await rms().getProductsById(d.productIds)).map((p) => `- ${p.name}`).join("\n") : "";

  await sendEmail({
    to: teamInbox(),
    replyTo: d.contact.email,
    subject: `Website ${kind === "project" ? "project brief" : "production enquiry"} ${result.reference}: ${d.contact.name}`,
    text: [
      `${d.contact.name} · ${d.contact.email} · ${d.contact.phone ?? ""}`,
      `Date: ${d.eventDate ?? "?"} · Venue: ${d.venue ?? "?"} · ${d.setting ?? ""} · Power: ${d.power ?? ""}`,
      budget ? `Budget: ${budget}` : "",
      "",
      items,
      "",
      d.notes ?? "",
    ].join("\n"),
  });

  return NextResponse.json({ reference: result.reference });
}
