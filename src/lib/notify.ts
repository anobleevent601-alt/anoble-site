import "server-only";
import { SITE } from "@/config/site";

/**
 * Quote requests and enquiries go by email to the team (Tony), who
 * negotiates, books the job and invoices from their own systems. The site
 * does not write anything into Current RMS.
 * Uses Resend's HTTP API. Without RESEND_API_KEY nothing can be delivered, so
 * a deployed site reports a failure and the form asks the customer to call.
 * Only local development logs the email and carries on.
 * TODO(client): sending domain (e.g. quotes@anobleevent.com.au) needs DNS records on GoDaddy.
 */
export type EmailAttachment = { filename: string; content: string /* base64 */ };

export async function sendEmail(msg: { to: string; subject: string; text: string; replyTo?: string; attachments?: EmailAttachment[] }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? `${SITE.name} <quotes@anobleevent.com.au>`;
  if (!key || !msg.to) {
    const dev = process.env.NODE_ENV === "development";
    if (dev) console.info("[email:log-only]", msg.to || "(no inbox set)", "·", msg.subject);
    else console.error("[email] NOT SENT, RESEND_API_KEY is missing:", msg.subject);
    return { ok: dev, logged: true };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [msg.to], subject: msg.subject, text: msg.text, reply_to: msg.replyTo, attachments: msg.attachments?.length ? msg.attachments : undefined }),
    signal: AbortSignal.timeout(30_000),
  }).catch((err: Error) => {
    console.error("[email] failed", err.message);
    return null;
  });
  if (res && !res.ok) console.error("[email] failed", res.status, await res.text());
  return { ok: !!res?.ok, logged: false };
}

/** Where quote requests and enquiries go (Nia, 18 Dec 2026). Server-only, never sent to the browser. QUOTE_INBOX overrides it. */
export const teamInbox = () => process.env.QUOTE_INBOX || "info@anobleevent.com.au";

/** Short reference for the customer and the team, e.g. WEB-261218-4K7Q. */
export function newReference() {
  const d = new Date().toLocaleDateString("en-CA", { timeZone: "Australia/Brisbane" }).slice(2).replace(/-/g, "");
  const r = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `WEB-${d}-${r}`;
}
