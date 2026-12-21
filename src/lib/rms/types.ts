/**
 * The website's own shapes for the catalogue and quote requests.
 * Pages only ever see these types, never raw Current RMS JSON.
 */

export type Department = "styling" | "exhibition" | "production";

export type Category = {
  slug: string;
  name: string;
  department: Department;
  blurb: string;
};

export type Product = {
  id: string; // Current RMS product id
  slug: string;
  name: string;
  department: Department;
  category: string; // category slug (maps to an RMS product group)
  description?: string;
  size?: string; // read from the item name in RMS
  /** Price per event (RMS "per period" rate), ex GST. null = price on request. */
  price: number | null;
  /** Quantity held in RMS. Not shown on the site (client wants everything quotable). */
  stock?: number;
  themes: string[]; // from theme:<Name> tags in RMS
  tags?: string[]; // raw RMS tags, used for hide rules
  colours: string[];
  accessories?: { name: string; qty: number }[]; // RMS default accessories
  images: string[]; // empty = placeholder tile
  featured?: boolean;
  /** Confirmed Current RMS orders this item was on, last 3 years (see lib/rms/popularity). */
  orders?: number;
  /** Those orders by event month, Jan..Dec. */
  ordersByMonth?: number[];
  /** Product ids most often on the same orders, best first. */
  hiredWith?: string[];
};

export type EventDates = {
  /** ISO dates, yyyy-mm-dd */
  start: string; // bump-in / delivery
  event: string;
  end: string; // bump-out / collection
};

export type QuoteLine = { productId: string; qty: number; note?: string };

export type DeliveryChoice =
  | { kind: "van"; postcode: string; zoneId: string | null }
  | { kind: "install" }
  | { kind: "pickup" };

export type Contact = {
  name: string;
  company?: string;
  email: string;
  phone: string;
};

export type QuoteRequest = {
  contact: Contact;
  dates: EventDates;
  event: {
    type: string;
    guests?: string;
    venue: string;
    deliveryTime?: string;
    collectionTime?: string;
    notes?: string;
  };
  delivery: DeliveryChoice;
  lines: QuoteLine[];
  attachments?: { name: string; size: number }[];
};

export type ProductionEnquiry = {
  contact: Pick<Contact, "name" | "email"> & { phone?: string };
  eventDate: string;
  venue: string;
  setting: string;
  power: string;
  notes?: string;
  productIds: string[];
};

/** A saved copy of the whole online catalogue. The site only ever reads this, never Current RMS directly. */
export type Catalog = {
  syncedAt: string; // ISO time of the sync
  source: "sample" | "current-rms";
  categories: Category[];
  products: Product[];
};
