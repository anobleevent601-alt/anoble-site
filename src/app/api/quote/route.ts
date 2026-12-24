import { NextResponse } from "next/server";
import { z } from "zod";
import { SHOP, SITE } from "@/config/site";
import { formatDates, money, zoneForPostcode } from "@/lib/format";
import { getProductsById } from "@/lib/catalog";
import { newReference, sendEmail, teamInbox } from "@/lib/notify";
import { NOT_HUMAN, verifyHuman } from "@/lib/turnstile";
import { TOO_BIG, UPLOADS, WRONG_TYPE, allowedFile } from "@/lib/uploads";
import { deleteDraft, draftsEnabled, validId } from "@/lib/drafts";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const Body = z.object({
  contact: z.object({
    name: z.string().trim().min(2).max(120),
    company: z.string().trim().max(160).optional(),
    email: z.email().max(200),
    phone: z.string().trim().min(6).max(40),
  }),
  dates: z.object({ start: isoDate, event: isoDate, end: isoDate }).refine((d) => d.start <= d.event && d.event <= d.end, "Dates are out of order"),
  event: z.object({
    type: z.string().max(60),
    guests: z.string().max(20).optional(),
    venue: z.string().trim().min(3).max(300),
    deliveryTime: z.string().max(100).optional(),
    collectionTime: z.string().max(100).optional(),
    notes: z.string().max(3000).optional(),
  }),
  delivery: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("van"), postcode: z.string().max(4), zoneId: z.string().nullable() }),
    z.object({ kind: z.literal("install") }),
    z.object({ kind: z.literal("pickup") }),
  ]),
  lines: z.array(z.object({ productId: z.string().max(40), qty: z.number().int().min(1).max(SHOP.maxQtyPerLine) })).min(1).max(150),
  website: z.string().optional().nullable(), // honeypot
  human: z.string().max(4000).optional(), // Turnstile token
  draftId: z.string().max(40).optional(),
});

export async function POST(req: Request) {
  // The form sends its details as JSON in "data", with any files beside it.
  let json: unknown;
  let files: File[];
  try {
    const form = await req.formData();
    json = JSON.parse(String(form.get("data")));
    files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the form: some details are missing or invalid.", issues: parsed.error.issues.map((i) => i.path.join(".")) }, { status: 422 });
  }
  const { website, human, draftId, ...data } = parsed.data;
  if (website) return NextResponse.json({ reference: "WEB-0000" }); // bot: pretend success
  if (!(await verifyHuman(human, req.headers.get("x-forwarded-for")?.split(",")[0]))) return NextResponse.json({ error: NOT_HUMAN }, { status: 400 });

  if (files.length > UPLOADS.maxFiles || files.some((f) => !allowedFile(f.name))) return NextResponse.json({ error: WRONG_TYPE }, { status: 422 });
  if (files.reduce((a, f) => a + f.size, 0) > UPLOADS.maxTotalBytes) return NextResponse.json({ error: TOO_BIG }, { status: 413 });

  // Never trust prices or zones from the browser: re-read them from the saved catalogue.
  const products = await getProductsById(data.lines.map((l) => l.productId));
  if (products.length !== new Set(data.lines.map((l) => l.productId)).size) {
    return NextResponse.json({ error: "Some items are no longer available online. Please review your quote." }, { status: 409 });
  }
  if (data.delivery.kind === "van") {
    data.delivery.zoneId = zoneForPostcode(data.delivery.postcode)?.id ?? null;
  }

  const result = { reference: newReference() };

  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  const itemText = data.lines
    .map((l) => {
      const p = byId[l.productId];
      return `- ${l.qty} × ${p.name}${p.price !== null ? ` @ ${money(p.price)}` : " (price on request)"}`;
    })
    .join("\n");
  const when = formatDates(data.dates, "long");
  const delivery =
    data.delivery.kind === "van"
      ? `Van delivery, ${data.delivery.postcode ? `postcode ${data.delivery.postcode}` : "no postcode given"}${data.delivery.zoneId ? ` (${data.delivery.zoneId})` : data.delivery.postcode ? " (outside zones)" : ""}`
      : data.delivery.kind === "install"
        ? "Delivery with set-up (team to quote)"
        : "Customer pickup";

  const attachments = await Promise.all(
    files.map(async (f) => ({ filename: f.name.slice(0, 200), content: Buffer.from(await f.arrayBuffer()).toString("base64") })),
  );

  // Team first: the customer only hears "we've got it" once we have.
  const team = await sendEmail({
    to: teamInbox(),
    attachments,
    replyTo: data.contact.email,
    subject: `Website quote request ${result.reference}: ${data.contact.name}, ${when}`,
    text: [
      `${data.contact.name}${data.contact.company ? `, ${data.contact.company}` : ""}`,
      `${data.contact.email} · ${data.contact.phone}`,
      `Dates: ${when} (event ${data.dates.event})`,
      `Event: ${data.event.type}, ${data.event.guests ?? "?"} guests, ${data.event.venue}`,
      `Delivery: ${delivery}. ${data.event.deliveryTime ?? ""} / ${data.event.collectionTime ?? ""}`,
      "",
      itemText,
      "",
      data.event.notes ?? "",
      files.length ? `Attached: ${files.map((f) => f.name).join(", ")}` : "",
    ].join("\n"),
  });
  if (!team.ok) {
    return NextResponse.json({ error: `Your request hasn't been sent. Please try again, or call us on ${SITE.phone}. Your list is still saved here.` }, { status: 502 });
  }

  const customer = await sendEmail({
    to: data.contact.email,
    subject: `We've got your quote request (${result.reference})`,
    text: `Hi ${data.contact.name.split(" ")[0]},\n\nThanks for your quote request for ${when}. Our team will review your list, add delivery and the damage waiver, and email your quote within ${SHOP.quoteTurnaround}.\n\n${itemText}\n\nThis is a request, not a booking.\n\nA Noble Event`,
  });
  if (validId(draftId) && draftsEnabled()) await deleteDraft(draftId); // sent, so no reminder
  return NextResponse.json({ reference: result.reference, emailed: customer.ok && !customer.logged });
}
