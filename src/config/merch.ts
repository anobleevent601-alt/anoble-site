/**
 * Hire shop merchandising: seasonal moments, ready-made kits and the team's
 * hand-picked items. Plan: "Hire shop merchandising plan" (21 Dec 2026).
 *
 * No Current RMS tagging is needed: moments match products by words in the
 * product name and group, kits and picks match by product name.
 */

export type Moment = {
  id: string;
  name: string;
  /** Yearly windows, month-day, inclusive. Switch on 6 to 8 weeks before the event. */
  windows: [string, string][];
  headline: string;
  /** 1 = small callout, 3 = main push. Current RMS history: Nov busiest, Jan quietest. */
  weight: 1 | 2 | 3;
  /** Lower-case words or phrases matched against "name group" of each product. */
  words: string[];
};

/** TODO(client): confirm moments, windows and which ones to push (weddings, formals and Halloween are open questions). */
export const MOMENTS: Moment[] = [
  {
    id: "conference",
    name: "Conferences and expos",
    windows: [["12-10", "05-31"], ["07-01", "10-15"]],
    headline: "Conference and expo season: quote early",
    weight: 3,
    words: ["stage deck", "lecturn", "lectern", "monitor", "truss", "pushups", "drape", "modular bar", "flooring", "ramp edge", "fabframe", "counter", "arm light", "carpet tiles", "signage feet", "treads", "handrails", "plinth"],
  },
  {
    id: "end-of-year",
    name: "End of year and Christmas parties",
    windows: [["08-01", "12-20"]],
    headline: "End of year events book out first. Lock in your date",
    weight: 3,
    words: ["christmas", "santa", "xmas", "bauble", "snow", "reindeer", "sleigh", "fairy light", "stage deck", "dry bar", "bollard", "carpet runner", "gold"],
  },
  {
    id: "awards",
    name: "Awards and gala nights",
    windows: [["01-15", "03-31"], ["08-01", "11-30"]],
    headline: "Awards and gala nights",
    weight: 2,
    words: ["bollard", "carpet runner", "illuminated", "lecturn", "lectern", "gold", "votive", "candelabra", "chandelier", "plinth", "velvet", "mirrored", "dry bar"],
  },
  {
    id: "nye",
    name: "New Year's Eve",
    windows: [["11-01", "12-30"]],
    headline: "New Year's Eve: gold, mirror and neon",
    weight: 1,
    words: ["gold", "mirror", "neon", "sequin", "glitter", "disco", "champagne", "marquee letter", "fairy light", "illuminated"],
  },
  {
    id: "summer",
    name: "Summer and Australia Day",
    windows: [["12-01", "01-26"]],
    headline: "Summer parties and Australia Day",
    weight: 1,
    words: ["beach", "tropical", "pool", "lawn", "umbrella", "parasol", "cabana", "americana", "bamboo", "palm", "australia", "marquee", "deck chair", "rattan", "seagrass"],
  },
  {
    id: "lunar-new-year",
    name: "Lunar New Year",
    windows: [["01-01", "02-15"]],
    headline: "Lunar New Year",
    weight: 1,
    words: ["lantern", "oriental", "asian", "chinese", "red velvet", "red crush"],
  },
  {
    id: "valentines",
    name: "Valentine's Day",
    windows: [["01-10", "02-13"]],
    headline: "Valentine's Day",
    weight: 1,
    words: ["heart", "love", "rose", "pink", "neon", "candle", "candelabra", "votive", "red velvet", "red crush", "arch"],
  },
  {
    id: "weddings",
    name: "Weddings",
    windows: [["01-15", "05-31"], ["07-01", "11-30"]],
    headline: "Wedding season",
    weight: 1,
    words: ["arch", "arbour", "ceremony", "floral", "flower", "americana", "candle", "votive", "vase", "centrepiece", "centerpiece", "charger", "chair cover", "white"],
  },
  {
    id: "easter",
    name: "Easter",
    windows: [["02-20", "04-05"]],
    headline: "Easter is coming",
    weight: 1,
    words: ["easter", "bunny", "egg", "spring", "pastel"],
  },
  {
    id: "eofy",
    name: "End of financial year",
    windows: [["05-10", "06-30"]],
    headline: "End of financial year events",
    weight: 2,
    words: ["stage deck", "lecturn", "lectern", "dry bar", "bar stool", "ottoman", "lounge", "monitor", "bollard"],
  },
  {
    id: "christmas-in-july",
    name: "Christmas in July",
    windows: [["06-01", "07-31"]],
    headline: "Christmas in July",
    weight: 1,
    words: ["christmas", "santa", "xmas", "bauble", "snow", "winter", "reindeer", "sleigh", "fairy light"],
  },
  {
    id: "ekka",
    name: "Ekka and Brisbane Festival",
    windows: [["06-15", "09-20"]],
    headline: "Ekka and Brisbane Festival",
    weight: 1,
    words: ["country", "western", "hay", "barrel", "carnival", "rodeo", "picket", "bali flag", "flags"],
  },
  {
    id: "formals",
    name: "School formals",
    windows: [["08-01", "11-15"]],
    headline: "Formal season: red carpet arrivals",
    weight: 1,
    words: ["carpet runner", "bollard", "hollywood", "gatsby", "masquerade", "illuminated", "neon", "arch", "photo wall"],
  },
  {
    id: "halloween",
    name: "Halloween",
    windows: [["09-15", "10-31"]],
    headline: "Halloween is coming",
    weight: 1,
    words: ["halloween", "skull", "skeleton", "spider", "pumpkin", "coffin", "gothic"],
  },
  {
    id: "melbourne-cup",
    name: "Melbourne Cup",
    windows: [["09-25", "11-04"]],
    headline: "Race day styling",
    weight: 1,
    words: ["race", "horse", "jockey", "picket", "garden", "floral", "champagne", "hedge", "green wall"],
  },
];

function md(now: Date) {
  return now.toLocaleDateString("en-CA", { timeZone: "Australia/Brisbane" }).slice(5);
}

const inWindow = (d: string, [from, to]: [string, string]) => (from <= to ? d >= from && d <= to : d >= from || d <= to);

/** Moments on right now, most important first. */
export function activeMoments(now = new Date()) {
  const d = md(now);
  return MOMENTS.filter((m) => m.windows.some((w) => inWindow(d, w))).sort((a, b) => b.weight - a.weight);
}

/**
 * Words that mark parts, consumables and services. They stay in the shop but
 * never rank in Featured or get the "Often hired" label: nobody browses for
 * stage bolts or storage, even though they top the Current RMS order list.
 */
export const PART_WORDS = [
  "bolt", "bolts", "pin", "pins", "spigot", "packers", "clamp", "clamps", "shackle", "shackles", "sling", "slings",
  "cable", "cables", "lead", "leads", "per diem", "per diems", "storage", "courier", "per sq", "sq metre", "per sqm",
  "ladder", "fork lift", "radios", "star pickets", "post cap", "base plate", "skirt rail", "shot bag", "french brace",
  "weights", "gluts", "tracking rope", "swage", "thimble", "gripple", "socks", "consumables", "allowance", "iec",
  "cable tray", "power supply", "driver", "distribution rack", "control cable", "motor controller",
];
export const PART_GROUPS = ["miscellaneous", "power"];

/**
 * Hand-picked by the team: product names exactly as in Current RMS (case and
 * punctuation don't matter). TODO(client): Jodie and Tony to pick 20 to 30.
 * Seeded from items that repeat on orders.
 */
export const PICKS: string[] = [
  "Bollards - Matt Black & Gold",
  "Gunmetal Grey Mirrored Base 40cm",
  "Votive - Glass Diamond Cylinder Silver/Brown 7x7.5cmH",
  "Plinth - Painted Plinth - 400mm x 400mm x 1100mm(h)",
  "Illuminated Treads - 600mm(h) x 2400mm(w)",
  "Modular Bar Curved 1200 X 600 X 1100 H",
  "Dry Bar - White Resin",
  "Carpet Runner - Red - 10 metre",
  "Curtain - Gold Velvet - 3000mm x 3000mm",
  "Santa Throne - resin",
];

export type KitDef = {
  id: string;
  name: string;
  blurb: string;
  /** Product names as in Current RMS. A name may be the start of a longer name. */
  items: { name: string; qty: number }[];
};

/**
 * Ready-made kits, built from items Current RMS shows are ordered together.
 * Quantities are a starting point; the team adjusts them to the venue.
 * TODO(client): confirm kits, sizes and quantities.
 */
export const KITS: KitDef[] = [
  {
    id: "pipe-and-drape",
    name: "Pipe and drape, 3 m bay",
    blurb: "Black pleated drape on telescopic uprights. Our most ordered kit for backdrops, room dividers and masking.",
    items: [
      { name: "Pushups - 3 Stage 2.46m – 6.0m Telescopic Post", qty: 2 },
      { name: "Pushups - Black Base Plate - 600 x 600mm", qty: 2 },
      { name: "Pushups - Base Plate Spigot", qty: 2 },
      { name: "Pushups - Telescopic Cross-Bar - 1.9m – 3.0m 2 Stage", qty: 1 },
      { name: "Drape - Black Woollen Pleated Curtains - 3.6m x 6m(h)", qty: 1 },
      { name: "Concrete Weights - Black (20kgs)", qty: 4 },
    ],
  },
  {
    id: "stage",
    name: "Stage, 4.8 x 2.4 m at 600 mm",
    blurb: "Four full decks with legs, black skirt and treads. Ready for speeches, awards and bands.",
    items: [
      { name: "Stage Deck - Full Deck - 2400mm x 1200mm", qty: 4 },
      { name: "Stage Leg - 0600mm (Yellow)", qty: 16 },
      { name: "Stage Skirt - 600mm (7.2m wide)", qty: 2 },
      { name: "Stage Skirt Rail - 2400mm (8ft)", qty: 4 },
      { name: "Treads - 600mm(h) x 1200mm (w)", qty: 1 },
      { name: "Handrails - 4ft (1200mm)", qty: 1 },
    ],
  },
  {
    id: "vip-entry",
    name: "VIP entry",
    blurb: "Red carpet with black and gold bollards. Awards nights, galas, formals and launches.",
    items: [
      { name: "Carpet Runner - Red - 10 metre", qty: 1 },
      { name: "Bollards - Matt Black & Gold", qty: 6 },
      { name: "Bollard Rope - 2M Braided - Red (Gold)", qty: 4 },
    ],
  },
  {
    id: "exhibition-stand",
    name: "Exhibition stand, 3 x 3 m",
    blurb: "Raised white floor with ramp edge, backlit frame wall, counter and arm lights.",
    items: [
      { name: "Flooring - White Satin Board - 1000mm x 1000mm x 16mm", qty: 9 },
      { name: "Ramp Edge (Aluminium) - White - 2.0 metres", qty: 3 },
      { name: "Ramp Edge (Aluminium) - White - 1.0 metres External Corner K", qty: 2 },
      { name: "FabFrame® Framework - 2900mm x 2400mm", qty: 1 },
      { name: "Counter - White Melamine Lockable Display Counter", qty: 1 },
      { name: "Exhibition Arm Lights - 32w LED Lights", qty: 3 },
    ],
  },
  {
    id: "modular-bar",
    name: "Modular bar",
    blurb: "Curved and straight bar sections with fascia inserts you can brand.",
    items: [
      { name: "Modular Bar Curved 1200 X 600 X 1100 H", qty: 2 },
      { name: "Modular Bar Curved Fascia Insert - 1690mm w x 1012mm", qty: 2 },
      { name: "Modular Bar rectangular section 1800mm x 600mm x 1100mm (h)", qty: 1 },
      { name: "Modular Bar Rectangular Fascia Insert - 1780mm (w) x 995mm", qty: 1 },
    ],
  },
  {
    id: "cocktail",
    name: "Cocktail dry bars",
    blurb: "Six stainless dry bars with black covers for networking and pre-dinner drinks.",
    items: [
      { name: "Dry Bar - Stainless Steel - 600mm", qty: 6 },
      { name: "Dry Bar Cover - Black", qty: 6 },
    ],
  },
  {
    id: "presenter",
    name: "Presenter setup",
    blurb: "Perspex and truss lectern with two 75 inch screens on stands.",
    items: [
      { name: "Perspex and Truss Lecturn", qty: 1 },
      { name: "Monitor - 75 inch - Sony Bravia 4K", qty: 2 },
      { name: "Monitor Stand - aNE Big City", qty: 2 },
    ],
  },
];
