/**
 * Site settings, including every rule the client (A Noble Event) has not
 * confirmed yet. Each open question is marked `TODO(client)` so it is easy
 * to find and change in one place.
 */

export const SITE = {
  name: "A Noble Event",
  tagline: "Passionate about what you do",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://anobleevent.com.au",
  /** TODO(client): public contact email to show on the site (none shown until confirmed). */
  email: null as string | null,
  phone: "(07) 3341 2823", // TODO(client): confirm number shown on the site
  address: {
    line1: "3/18 Beal Street",
    suburb: "Meadowbrook",
    state: "QLD",
    postcode: "4131",
  },
  social: {
    instagram: "https://www.instagram.com/", // TODO(client): real handles
    facebook: "https://www.facebook.com/",
  },
  sisterCompany: { name: "Scenery Makers Australia", url: "#" }, // TODO(client): URL
} as const;

export const SHOP = {
  /** TODO(client): show hire prices to everyone, or hide them ("Price on request" everywhere)? */
  showPrices: true,

  /** Label for items with no price in Current RMS (~370 items are $0). */
  priceOnRequestLabel: "Price on request",

  /** Rate wording. Most RMS products use a 3 day "per period" rate. */
  rateLabel: "per event",
  rateExplainer: "3-day hire rate, ex GST",

  /** TODO(client): GST shown ex or inc? Current RMS rates are stored ex GST. */
  pricesIncludeGst: false,

  /**
   * TODO(client): damage waiver rule. The RMS scoping found a damage waiver
   * service line of ~7.5% of rental on one order. Until confirmed, the site
   * says the team adds it, and does not calculate it.
   */
  damageWaiver: { mode: "added-by-team" as "added-by-team" | "percent", percent: 7.5 },

  /** No bond (confirmed in RMS scoping, 3 Dec 2026). */
  bond: null as null | number,

  /** TODO(client): how fast the team replies to a quote request. */
  quoteTurnaround: "1 business day",

  /** Show live availability from Current RMS when dates are set. */
  liveAvailability: true,

  /** Show "Only N left" when stock for the dates is at or below this. */
  lowStockThreshold: 5,

  /** Max quantity a visitor can add per line without talking to the team. */
  maxQtyPerLine: 200,
} as const;

/**
 * Van delivery zones. Prices are from Current RMS van zone runs (3 Dec 2026).
 * TODO(client): confirm prices and which postcodes / suburbs belong to each
 * zone. The postcode ranges below are a first guess for the preview only.
 */
export type DeliveryZone = {
  id: string;
  name: string;
  price: number;
  postcodes: Array<[number, number]>; // inclusive ranges
};

export const DELIVERY_ZONES: DeliveryZone[] = [
  { id: "logan", name: "Logan", price: 60, postcodes: [[4114, 4133], [4205, 4207], [4280, 4280]] },
  { id: "city", name: "Brisbane", price: 80, postcodes: [[4000, 4113], [4151, 4179]] },
  { id: "moreton", name: "Moreton Bay", price: 120, postcodes: [[4500, 4521]] },
  { id: "goldcoast", name: "Gold Coast", price: 160, postcodes: [[4208, 4230]] },
];

export const PICKUP = {
  label: "Pick up from Meadowbrook",
  detail: `${SITE.address.line1}, ${SITE.address.suburb}`,
};

export const LAUNCH = {
  /** TODO(client): launch date. Until set, the site runs as a private preview (noindex). */
  date: null as string | null,
  live: process.env.NEXT_PUBLIC_SITE_LIVE === "true",
};
