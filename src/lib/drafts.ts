import "server-only";
import { del, head, list, put } from "@vercel/blob";

/**
 * Unfinished quotes, for the one-off "you left something in your quote"
 * reminder. Saved only when the customer leaves the box ticked on the quote
 * form. Stored in Vercel Blob under drafts/<random id>.json; ids are random
 * UUIDs, so the files can't be guessed. Deleted when the quote is sent, and
 * by the reminder cron after 14 days.
 */
export type Draft = {
  id: string;
  email: string;
  name?: string;
  lines: { id: string; qty: number }[];
  createdAt: string;
  updatedAt: string;
  remindedAt?: string;
};

export const draftsEnabled = () => !!process.env.BLOB_READ_WRITE_TOKEN;
const path = (id: string) => `drafts/${id}.json`;
export const validId = (id: unknown): id is string => typeof id === "string" && /^[0-9a-f-]{36}$/.test(id);

export async function saveDraft(d: Draft) {
  await put(path(d.id), JSON.stringify(d), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
  });
}

export async function readDraft(id: string): Promise<Draft | null> {
  try {
    const meta = await head(path(id));
    const r = await fetch(meta.url, { cache: "no-store" });
    return r.ok ? ((await r.json()) as Draft) : null;
  } catch {
    return null;
  }
}

export async function deleteDraft(id: string) {
  try {
    await del(path(id));
  } catch {
    /* already gone */
  }
}

export async function allDrafts(): Promise<Draft[]> {
  const out: Draft[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: "drafts/", cursor, limit: 1000 });
    for (const b of page.blobs) {
      const r = await fetch(b.url, { cache: "no-store" }).catch(() => null);
      if (r?.ok) out.push((await r.json()) as Draft);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}
