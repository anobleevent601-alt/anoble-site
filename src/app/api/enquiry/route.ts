import { NextResponse } from "next/server";
import { z } from "zod";
import { SITE } from "@/config/site";
import { getProductsById } from "@/lib/catalog";
import { newReference, sendEmail, teamInbox } from "@/lib/notify";
import { NOT_HUMAN, verifyHuman } from "@/lib/turnstile";

/** Production enquiries (shortlist, no prices), "start a project" briefs and activation custom quotes. */
const Body = z.object({
  contact: z.object({ name: z.string().trim().min(2).max(120), email: z.email(), phone: z.string().max(40).optional() }),
  eventDate: z.string().max(20).optional(),
  venue: z.string().max(300).optional(),
  setting: z.string().max(40).optional(),
  power: z.string().max(60).optional(),
  notes: z.string().max(3000).optional(),
  productIds: z.array(z.string().max(40)).max(100).default([]),
  kind: z.enum(["production", "project", "activation"]).default("production"),
  company: z.string().max(160).optional(),
  activationType: z.string().max(80).optional(),
  audience: z.string().max(60).optional(),
  location: z.string().max(200).optional(),
  human: z.string().max(4000).optional(),
  budget: z.string().max(60).optional(),
  website: z.string().optional().nullable(),
});

const LABEL = { production: "production enquiry", project: "project brief", activation: "activation quote request" } as const;

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please check the form: some details are missing." }, { status: 422 });
  const { website, kind, budget, human, company, activationType, audience, location, ...d } = parsed.data;
  if (website) return NextResponse.json({ reference: "WEB-0000" });
  if (!(await verifyHuman(human, req.headers.get("x-forwarded-for")?.split(",")[0]))) return NextResponse.json({ error: NOT_HUMAN }, { status: 400 });

  const result = { reference: newReference() };
  const items = d.productIds.length ? (await getProductsById(d.productIds)).map((p) => `- ${p.name}`).join("\n") : "";

  const sent = await sendEmail({
    to: teamInbox(),
    replyTo: d.contact.email,
    subject: `Website ${LABEL[kind]} ${result.reference}: ${d.contact.name}${company ? ` (${company})` : ""}`,
    text: [
      `${d.contact.name} · ${d.contact.email} · ${d.contact.phone ?? ""}`,
      `Date: ${d.eventDate ?? "?"} · Venue: ${d.venue ?? "?"} · ${d.setting ?? ""} · Power: ${d.power ?? ""}`,
      budget ? `Budget: ${budget}` : "",
      company ? `Company or brand: ${company}` : "",
      activationType ? `Activation: ${activationType}` : "",
      audience ? `Audience: ${audience}` : "",
      location ? `Location: ${location}` : "",
      "",
      items,
      "",
      d.notes ?? "",
    ].join("\n"),
  });

  if (!sent.ok) return NextResponse.json({ error: `That hasn't been sent. Please try again, or call us on ${SITE.phone}.` }, { status: 502 });
  return NextResponse.json({ reference: result.reference });
}
