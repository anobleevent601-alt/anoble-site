import type { Catalog, Category, Product } from "@/lib/rms/types";

/**
 * SAMPLE stock for the preview build. Names, sizes and prices are
 * illustrative, not pulled from A Noble Event's Current RMS. The site
 * falls back to this only when no synced copy of Current RMS exists yet.
 */

export const CATEGORIES: Category[] = [
  { slug: "decor", name: "Decor", department: "styling", blurb: "Neon, plinths, statement pieces." },
  { slug: "table-decor", name: "Table Decor", department: "styling", blurb: "Candles, vases, lanterns, chargers." },
  { slug: "linen", name: "Linen", department: "styling", blurb: "Tablecloths, runners, napkins." },
  { slug: "furniture", name: "Furniture", department: "styling", blurb: "Lounges, chairs, bars and tables." },
  { slug: "backdrops", name: "Backdrops and Banners", department: "styling", blurb: "Arches, walls and photo backdrops." },
  { slug: "props", name: "Props", department: "styling", blurb: "Giant pieces and theme props." },
  { slug: "flats", name: "Flats", department: "styling", blurb: "Painted scenic flats." },
  { slug: "drapes", name: "Curtains and Drapes", department: "styling", blurb: "Velvet, sheer and star cloth." },
  { slug: "christmas", name: "Christmas", department: "styling", blurb: "Trees, wreaths and seasonal sets." },
  { slug: "audio", name: "Audio", department: "production", blurb: "Speakers, mics and desks." },
  { slug: "lighting", name: "Lighting", department: "production", blurb: "Wash, spot and effects." },
  { slug: "vision", name: "Vision", department: "production", blurb: "LED walls, projection, screens." },
  { slug: "staging", name: "Staging", department: "production", blurb: "Decks, risers and steps." },
  { slug: "rigging", name: "Rigging", department: "production", blurb: "Truss and hoists." },
];

type Seed = Omit<Product, "slug" | "images" | "department"> & { images?: string[] };

const styling: Seed[] = [
  { id: "1001", name: "Gold art deco arch", category: "backdrops", size: "2400mm(h) × 1800mm(w)", price: 120, stock: 2, themes: ["Hollywood", "Great Gatsby"], colours: ["Gold"], accessories: [{ name: "Sandbag weight", qty: 2 }], featured: true, description: "A stepped art deco arch in brushed gold. Frames a stage, an entry or a photo wall." },
  { id: "1002", name: "Glass hurricane lantern", category: "table-decor", size: "300mm(h)", price: 6, stock: 60, themes: ["Garden Party", "Winter Wonderland"], colours: ["Clear"], featured: true },
  { id: "1003", name: "Black velvet lounge", category: "furniture", size: "3 seater", price: 95, stock: 6, themes: ["Hollywood", "Great Gatsby"], colours: ["Black"], featured: true, description: "Deep-buttoned black velvet three-seater for VIP corners and green rooms." },
  { id: "1004", name: "White linen tablecloth", category: "linen", size: "3000mm × 1350mm", price: 14, stock: 120, themes: [], colours: ["White"] },
  { id: "1005", name: "Gold charger plate", category: "table-decor", size: "330mm dia", price: 2, stock: 400, themes: ["Great Gatsby", "Christmas"], colours: ["Gold"] },
  { id: "1006", name: "Painted flat, brick", category: "flats", size: "2400mm × 1200mm", price: 45, stock: 10, themes: ["Neon"], colours: ["Red"], accessories: [{ name: "French brace", qty: 1 }] },
  { id: "1007", name: "Giant champagne glass", category: "props", size: "1800mm(h)", price: null, stock: 1, themes: ["Great Gatsby", "Hollywood"], colours: ["Clear", "Gold"], featured: true },
  { id: "1008", name: "Red velvet drape", category: "drapes", size: "6m drop", price: 38, stock: 24, themes: ["Hollywood"], colours: ["Red"] },
  { id: "1009", name: "Flocked Christmas tree", category: "christmas", size: "2400mm(h)", price: 150, stock: 3, themes: ["Christmas", "Winter Wonderland"], colours: ["White", "Green"] },
  { id: "1010", name: "Mirror cylinder plinth", category: "decor", size: "450mm × 450mm × 900mm(h)", price: 10, stock: 12, themes: ["Hollywood", "Winter Wonderland"], colours: ["Silver"], featured: true },
  { id: "1011", name: "Neon sign “Cheers”", category: "decor", size: "900mm(w)", price: null, stock: 1, themes: ["Neon"], colours: ["Red"] },
  { id: "1012", name: "Bentwood chair, white", category: "furniture", size: "Standard", price: 8, stock: 150, themes: ["Garden Party"], colours: ["White"] },
  { id: "1013", name: "Marquee letter", category: "decor", size: "1200mm(h), per letter", price: 15, stock: 40, themes: ["Hollywood", "Neon"], colours: ["White"] },
  { id: "1014", name: "Tropical palm in planter", category: "props", size: "2100mm(h)", price: 35, stock: 14, themes: ["Tropical"], colours: ["Green"] },
  { id: "1015", name: "Rattan peacock chair", category: "furniture", size: "1500mm(h)", price: 55, stock: 4, themes: ["Tropical", "Garden Party"], colours: ["Natural"] },
  { id: "1016", name: "Sequin table runner, gold", category: "linen", size: "2700mm × 300mm", price: 9, stock: 50, themes: ["Great Gatsby", "Christmas"], colours: ["Gold"] },
  { id: "1017", name: "Black star cloth backdrop", category: "drapes", size: "6m × 4m", price: 180, stock: 2, themes: ["Hollywood", "Winter Wonderland"], colours: ["Black"] },
  { id: "1018", name: "Hedge wall panel", category: "backdrops", size: "2400mm × 1200mm", price: 40, stock: 16, themes: ["Garden Party", "Tropical"], colours: ["Green"], accessories: [{ name: "Base stand", qty: 1 }] },
  { id: "1019", name: "Gold candelabra, 5 arm", category: "table-decor", size: "750mm(h)", price: 18, stock: 30, themes: ["Great Gatsby", "Christmas"], colours: ["Gold"] },
  { id: "1020", name: "Bud vase set, amber", category: "table-decor", size: "Set of 5", price: 5, stock: 80, themes: ["Garden Party"], colours: ["Amber"] },
  { id: "1021", name: "Cocktail bar, white gloss", category: "furniture", size: "1800mm(w)", price: 160, stock: 3, themes: [], colours: ["White"] },
  { id: "1022", name: "Giant candy cane", category: "christmas", size: "1500mm(h)", price: 25, stock: 8, themes: ["Christmas"], colours: ["Red", "White"] },
  { id: "1023", name: "Disco ball, 500mm", category: "decor", size: "500mm dia", price: 30, stock: 5, themes: ["Neon", "Great Gatsby"], colours: ["Silver"] },
  { id: "1025", name: "Giant Easter egg, pastel", category: "props", size: "1200mm(h)", price: 45, stock: 4, themes: ["Easter"], colours: ["White"] },
  { id: "1026", name: "Bunny ear arch", category: "backdrops", size: "2400mm(h)", price: 140, stock: 1, themes: ["Easter", "Garden Party"], colours: ["White"] },
  { id: "1027", name: "Set build: castle facade", category: "flats", size: "4800mm × 3000mm", price: null, stock: 1, themes: [], colours: [], tags: ["set-build"] },
  { id: "1024", name: "Painted flat, Parisian street", category: "flats", size: "2400mm × 1200mm", price: null, stock: 6, themes: [], colours: [], accessories: [{ name: "French brace", qty: 1 }] },
];

const production: Seed[] = [
  { id: "2001", name: "Line array speaker system", category: "audio", price: null, stock: 2, themes: [], colours: [] },
  { id: "2002", name: "Wireless handheld mic", category: "audio", price: null, stock: 12, themes: [], colours: [] },
  { id: "2003", name: "LED wash light", category: "lighting", price: null, stock: 40, themes: [], colours: [] },
  { id: "2004", name: "Moving head spot", category: "lighting", price: null, stock: 16, themes: [], colours: [] },
  { id: "2005", name: "LED screen wall", category: "vision", price: null, stock: 1, themes: [], colours: [] },
  { id: "2006", name: "Projector and screen", category: "vision", price: null, stock: 4, themes: [], colours: [] },
  { id: "2007", name: "Stage deck 2.4m × 1.2m", category: "staging", price: null, stock: 30, themes: [], colours: [] },
  { id: "2008", name: "Box truss 3m", category: "rigging", price: null, stock: 24, themes: [], colours: [] },
];

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[“”"']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const deptOf = (cat: string) => CATEGORIES.find((c) => c.slug === cat)!.department;

const PRODUCTS: Product[] = [...styling, ...production].map((p) => ({
  ...p,
  slug: slugify(p.name),
  department: deptOf(p.category),
  images: p.images ?? [],
}));

export const THEMES = ["Hollywood", "Great Gatsby", "Tropical", "Winter Wonderland", "Neon", "Garden Party", "Christmas"];

export const SAMPLE_CATALOG: Catalog = {
  syncedAt: "2026-12-10T00:00:00.000Z",
  source: "sample",
  categories: CATEGORIES,
  products: PRODUCTS,
};
