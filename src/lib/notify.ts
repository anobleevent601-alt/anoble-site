import "server-only";
import { SITE } from "@/config/site";

/**
 * Sends the team a copy of each request and the customer a confirmation.
 * Uses Resend's HTTP API when RESEND_API_KEY is set; otherwise just logs,
 * so the preview works without an email account.
 * TODO(client): sending domain (e.g. quotes@anobleevent.com.au) needs DNS records on GoDaddy.
 */
export async function sendEmail(msg: { to: string; subject: string; text: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? `${SITE.name} <quotes@anobleevent.com.au>`;
  if (!key || !msg.to) {
    console.info("[email:log-only]", msg.to, "·", msg.subject);
    return { ok: true, logged: true };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [msg.to], subject: msg.subject, text: msg.text, reply_to: msg.replyTo }),
  });
  if (!res.ok) console.error("[email] failed", res.status, await res.text());
  return { ok: res.ok, logged: false };
}

/** Team inbox comes only from the QUOTE_INBOX env var, so no address is in the code. */
export const teamInbox = () => process.env.QUOTE_INBOX ?? "";
