/**
 * Site settings, including every rule the client (A Noble Event) has not
 * confirmed yet. Each open question is marked `TODO(client)` so it is easy
 * to find and change in one place.
 */

export const SITE = {
  name: "A Noble Event",
  tagline: "Full-service event consultants",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://anobleevent.com.au",
  /** TODO(client): public contact email to show on the site (none shown until confirmed). */
  email: null as string | null,
  phone: "(07) 3341 2823", // TODO(client): confirm number shown on the site
  /** Client asked (17 Dec 2026) to say Brisbane / QLD only, no suburb or street address. */
  location: { city: "Brisbane", state: "QLD", label: "Brisbane, QLD" },
  social: {
    instagram: "https://www.instagram.com/anobleevent/", // from the old site; TODO(client): confirm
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

  /**
   * No stock availability is shown anywhere (client decision, 17 Dec 2026):
   * every item is quotable, and the team sorts out stock after the request.
   */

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
  label: "Pick up from our warehouse",
  detail: "Brisbane, QLD. Address confirmed with your quote",
};

export const LAUNCH = {
  /** TODO(client): launch date. Until set, the site runs as a private preview (noindex). */
  date: null as string | null,
  live: process.env.NEXT_PUBLIC_SITE_LIVE === "true",
};

/**
 * Catalogue rules applied to everything synced from Current RMS.
 * The team manages these with tags on each product in Current RMS:
 *   web           - only used if requireWebTag is true
 *   theme:<Name>  - theme filter, e.g. theme:Hollywood, theme:Easter
 *   colour:<Name> - colour filter, e.g. colour:Gold
 *   featured      - shown first in "Featured" sort
 *   no-web        - hide this product even if tagged web
 */
export const CATALOG_RULES = {
  /**
   * Current RMS product groups never shown for hire (set build stock, per Tony).
   * A name also hides its sub-groups: "Set Build" hides "Set Build - Paint" etc.
   * Real group names as of 20 Dec 2026. TODO(client): confirm Complex Set,
   * Set Components, Consumables, FabFrame Part, Saftey, Tattersall's Christmas.
   */
  excludedGroups: ["Set Build", "Complex Set", "Set Components", "Consumables", "FabFrame Part"],
  excludedTags: ["no-web", "set-build"],
  /**
   * false: every active product goes online except the hidden groups and tags above
   * (Nia, 20 Dec 2026: tagging "web" one by one is too slow). true: only products tagged "web".
   */
  requireWebTag: false,
  /**
   * Which site department a Current RMS product group belongs to. Matched by
   * words in the group name; anything unmatched is styling.
   * TODO(client): check against their real group names after the first sync.
   */
  departmentByGroup: {
    production: ["audio", "sound", "lighting", "vision", "video", "led", "screen", "projector", "staging", "stage", "rigging", "truss", "power", "av"],
    exhibition: ["exhibition", "expo", "display", "booth", "shell scheme"],
  } as Record<"production" | "exhibition", string[]>,
};

/**
 * Seasonal pushes: while a season is on, its theme jumps to the front of the
 * theme filter, gets a banner in the hire shop, and its tagged products sort first.
 * Dates are month-day (yearly). TODO(client): confirm seasons and windows.
 */
export const SEASONS: { theme: string; from: string; to: string; headline: string }[] = [
  { theme: "Easter", from: "02-20", to: "04-20", headline: "Easter is coming" },
  { theme: "EOFY", from: "05-10", to: "06-30", headline: "End of financial year events" },
  { theme: "Halloween", from: "09-15", to: "10-31", headline: "Halloween is coming" },
  { theme: "Melbourne Cup", from: "09-25", to: "11-04", headline: "Race day styling" },
  { theme: "Christmas", from: "10-01", to: "12-24", headline: "Christmas party season" },
];

export function activeSeasons(now = new Date()) {
  const md = now.toLocaleDateString("en-CA", { timeZone: "Australia/Brisbane" }).slice(5);
  return SEASONS.filter((s) => (s.from <= s.to ? md >= s.from && md <= s.to : md >= s.from || md <= s.to));
}

/** Old site's Instagram. Feed shows when INSTAGRAM_FEED_URL is set (see README). */
export const INSTAGRAM_HANDLE = "anobleevent";

/**
 * Home page hero photo. TODO(client): Jodie is sending the image. Drop it in
 * /public/hero/ and set src, e.g. "/hero/home.jpg" (2400px wide, landscape).
 */
export const HOME_HERO: { src: string | null; alt: string } = {
  src: null,
  alt: "An A Noble Event production",
};
