import "server-only";
import type { Catalog } from "./types";

/**
 * Reads the online catalogue out of Current RMS (now OnRent Events).
 * Only the scheduled sync calls this, never a page, so a Current RMS
 * outage can't take the site down.
 *
 * NOT WIRED UP YET: waiting on an API key from an A Noble Event admin.
 * When it arrives, fill in fetchCatalogFromRms():
 * - GET products tagged "web" (paged), active only.
 * - Map each to our Product: product group -> category, "per period"
 *   rate -> price ($0 -> null, shown as "Price on request"), tags ->
 *   themes and colours, image URLs -> images, default accessories ->
 *   accessories, name -> size where the name holds dimensions.
 * - Build categories from the groups that have web products.
 * The site never writes to Current RMS.
 */

const BASE = process.env.CURRENT_RMS_BASE_URL ?? "https://api.current-rms.com/api/v1";

export function rmsConfigured() {
  return !!(process.env.CURRENT_RMS_SUBDOMAIN && process.env.CURRENT_RMS_API_KEY);
}

export async function rmsGet<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
    headers: {
      "X-SUBDOMAIN": process.env.CURRENT_RMS_SUBDOMAIN ?? "",
      "X-AUTH-TOKEN": process.env.CURRENT_RMS_API_KEY ?? "",
      Accept: "application/json",
    },
  });
  if (!res.ok) throw new Error(`Current RMS ${res.status} on ${path}`);
  return (await res.json()) as T;
}

export async function fetchCatalogFromRms(): Promise<Catalog> {
  throw new Error("Current RMS sync is not implemented yet (waiting on the API key).");
}
