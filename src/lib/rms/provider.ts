import type {
  Availability,
  Category,
  EventDates,
  Product,
  ProductionEnquiry,
  QuoteRequest,
  QuoteResult,
} from "./types";

/**
 * Everything the website needs from the stock system. The mock provider
 * (mock.ts) serves sample data; the Current RMS provider (current-rms.ts)
 * talks to the real API once A Noble Event shares an API key.
 */
export interface RmsProvider {
  readonly name: string;
  listCategories(): Promise<Category[]>;
  listProducts(filter?: { category?: string; department?: string }): Promise<Product[]>;
  getProduct(slug: string): Promise<Product | null>;
  getProductsById(ids: string[]): Promise<Product[]>;
  getAvailability(productIds: string[], dates: EventDates): Promise<Availability[]>;
  /** Creates a draft opportunity typed "Website" for the team to price. */
  createQuoteRequest(req: QuoteRequest): Promise<QuoteResult>;
  /** Production enquiry: also a draft opportunity, no prices. */
  createProductionEnquiry(req: ProductionEnquiry): Promise<QuoteResult>;
}
