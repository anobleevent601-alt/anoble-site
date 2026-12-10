import type { RmsProvider } from "./provider";
import type { Availability, EventDates, Product, QuoteRequest, QuoteResult } from "./types";

/**
 * Current RMS (now OnRent Events) provider. NOT WIRED UP YET.
 *
 * Waiting on A Noble Event for: an API key from an admin user, the API
 * docs (now behind their login), and the ids of their "Website"
 * opportunity type, store, and the "web" product tag.
 *
 * Plan for each method:
 * - listProducts / getProduct: GET products filtered by the "web" tag,
 *   mapped to our Product type (group -> category, rate -> price,
 *   $0 rate -> null "price on request", accessories -> accessories).
 *   Cache with Next's fetch revalidate (e.g. 15 minutes).
 * - getAvailability: availability for the product ids between bump-in
 *   and bump-out, never cached for long (60 seconds).
 * - createQuoteRequest: find or create the member (organisation/contact)
 *   by email, then create a DRAFT opportunity typed "Website" with the
 *   dates, delivery choice, venue, notes and item lines (default
 *   accessories are added by RMS). Return its number as the reference.
 *
 * The site never edits existing records in Current RMS: it only reads
 * stock and creates new draft opportunities and members.
 */

const BASE = process.env.CURRENT_RMS_BASE_URL ?? "https://api.current-rms.com/api/v1";

function headers() {
  const subdomain = process.env.CURRENT_RMS_SUBDOMAIN;
  const token = process.env.CURRENT_RMS_API_KEY;
  if (!subdomain || !token) {
    throw new Error("Current RMS is not configured: set CURRENT_RMS_SUBDOMAIN and CURRENT_RMS_API_KEY");
  }
  return {
    "X-SUBDOMAIN": subdomain,
    "X-AUTH-TOKEN": token,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
}

async function rms<T>(path: string, init?: RequestInit & { revalidate?: number }): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { ...headers(), ...(init?.headers ?? {}) },
    next: init?.revalidate !== undefined ? { revalidate: init.revalidate } : undefined,
  });
  if (!res.ok) throw new Error(`Current RMS ${res.status} on ${path}`);
  return (await res.json()) as T;
}

function notYet(what: string): never {
  throw new Error(`Current RMS provider: ${what} is not implemented yet (waiting on API docs and key).`);
}

export const currentRmsProvider: RmsProvider = {
  name: "current-rms",
  async listCategories() {
    return notYet("listCategories");
  },
  async listProducts(): Promise<Product[]> {
    void rms; // keeps the helper referenced until the mapping is written
    return notYet("listProducts");
  },
  async getProduct() {
    return notYet("getProduct");
  },
  async getProductsById() {
    return notYet("getProductsById");
  },
  async getAvailability(_ids: string[], _dates: EventDates): Promise<Availability[]> {
    return notYet("getAvailability");
  },
  async createQuoteRequest(_req: QuoteRequest): Promise<QuoteResult> {
    return notYet("createQuoteRequest");
  },
  async createProductionEnquiry(): Promise<QuoteResult> {
    return notYet("createProductionEnquiry");
  },
};
