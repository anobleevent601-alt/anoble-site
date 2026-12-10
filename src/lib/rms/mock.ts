import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import type { RmsProvider } from "./provider";
import type { Availability, EventDates, QuoteResult } from "./types";

/** Small stable hash so mock availability is the same on every refresh. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mockReference(): QuoteResult {
  const n = 1000 + Math.floor(Math.random() * 9000);
  return { reference: `WEB-${n}`, opportunityId: null };
}

export const mockProvider: RmsProvider = {
  name: "mock",

  async listCategories() {
    return CATEGORIES;
  },

  async listProducts(filter) {
    return PRODUCTS.filter(
      (p) =>
        (!filter?.category || p.category === filter.category) &&
        (!filter?.department || p.department === filter.department),
    );
  },

  async getProduct(slug) {
    return PRODUCTS.find((p) => p.slug === slug) ?? null;
  },

  async getProductsById(ids) {
    return PRODUCTS.filter((p) => ids.includes(p.id));
  },

  async getAvailability(productIds: string[], dates: EventDates): Promise<Availability[]> {
    return productIds.map((id) => {
      const p = PRODUCTS.find((x) => x.id === id);
      const stock = p?.stock ?? 0;
      // Roughly: 70% fully free, 20% partly booked, 10% booked out.
      const r = hash(`${id}:${dates.start}:${dates.end}`) % 10;
      const available = r === 0 ? 0 : r <= 2 ? Math.max(1, Math.floor(stock / 3)) : stock;
      return { productId: id, stock, available };
    });
  },

  async createQuoteRequest(req) {
    const ref = mockReference();
    console.info("[rms:mock] quote request (would create draft opportunity typed Website)", ref.reference, JSON.stringify(req));
    return ref;
  },

  async createProductionEnquiry(req) {
    const ref = mockReference();
    console.info("[rms:mock] production enquiry", ref.reference, JSON.stringify(req));
    return ref;
  },
};
