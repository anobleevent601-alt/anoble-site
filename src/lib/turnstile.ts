import "server-only";

/**
 * Cloudflare Turnstile check for form posts (blocks bots without a puzzle for
 * real people). Off until TURNSTILE_SECRET_KEY is set, so local and preview
 * builds keep working without keys.
 */
export async function verifyHuman(token: unknown, ip?: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (typeof token !== "string" || !token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const j = (await r.json()) as { success?: boolean };
    return !!j.success;
  } catch {
    // Cloudflare unreachable: don't lose a real enquiry over it. The honeypot still applies.
    return true;
  }
}

export const NOT_HUMAN = "Please tick the \"I'm human\" check, then send again.";
