/**
 * The website's own shapes for stock, availability and quote requests.
 * Pages only ever see these types, never raw Current RMS JSON, so the
 * mock and the real Current RMS client are interchangeable.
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
  /** Total quantity held in RMS. */
  stock: number;
  themes: string[]; // from "web" tags in RMS
  colours: string[];
  accessories?: { name: string; qty: number }[]; // RMS default accessories
  images: string[]; // empty = placeholder tile
  featured?: boolean;
};

export type EventDates = {
  /** ISO dates, yyyy-mm-dd */
  start: string; // bump-in / delivery
  event: string;
  end: string; // bump-out / collection
};

export type Availability = {
  productId: string;
  available: number; // free for the dates
  stock: number;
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

export type QuoteResult = {
  /** Reference shown to the customer (RMS opportunity number when live). */
  reference: string;
  opportunityId: string | null;
};
