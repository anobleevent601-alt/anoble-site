import { NextResponse } from "next/server";
import { SITE } from "@/config/site";
import { getProductsById } from "@/lib/catalog";
import { allDrafts, deleteDraft, draftsEnabled, saveDraft } from "@/lib/drafts";
import { sendEmail, teamInbox } from "@/lib/notify";

/**
 * Daily: emails one reminder to anyone who started a quote, ticked
 * "email me a reminder", and didn't send it within 24 hours. Each draft gets
 * at most one email, and drafts are deleted after 14 days.
 */
export const maxDuration = 120;

const DAY = 24 * 60 * 60 * 1000;

export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!draftsEnabled()) return NextResponse.json({ skipped: "Vercel Blob not connected." });

  const now = Date.now();
  let sent = 0;
  let removed = 0;
  for (const d of await allDrafts()) {
    const age = now - Date.parse(d.updatedAt);
    if (now - Date.parse(d.createdAt) > 14 * DAY) {
      await deleteDraft(d.id);
      removed++;
      continue;
    }
    if (d.remindedAt || age < DAY) continue;

    const items = await getProductsById(d.lines.map((l) => l.id));
    const list = d.lines
      .map((l) => {
        const p = items.find((x) => x.id === l.id);
        return p ? `- ${l.qty} × ${p.name}` : null;
      })
      .filter(Boolean)
      .join("\n");
    const link = `${SITE.url}/quote?restore=${d.id}`;
    const r = await sendEmail({
      to: d.email,
      replyTo: teamInbox(),
      subject: "You left something in your quote",
      text: [
        `Hi ${d.name?.split(" ")[0] ?? "there"},`,
        "",
        "You started a hire quote with A Noble Event but didn't send it. Your list is saved:",
        "",
        list,
        "",
        `Pick up where you left off: ${link}`,
        "",
        "Questions, or need something you can't see? Just reply to this email or call us on " + SITE.phone + ".",
        "",
        "The A Noble Event team",
        "",
        "This is a one-off reminder. We won't email you about this quote again.",
      ].join("\n"),
    });
    if (r.ok) {
      await saveDraft({ ...d, remindedAt: new Date().toISOString() });
      sent++;
    }
  }
  return NextResponse.json({ sent, removed });
}
