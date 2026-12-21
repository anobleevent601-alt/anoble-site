/**
 * Case studies. All placeholders until Jodie picks projects and photos.
 * `look` lists the hire pieces visible in the hero shot ("shop the look"),
 * with hotspot positions as % of the photo. `productSlug` matches the sample
 * catalogue, `name` the real Current RMS product (exact name, or its start).
 */

export type CaseStudy = {
  slug: string;
  title: string;
  accent: string; // last word, set in the light accent style
  type: "Corporate" | "Gala" | "Activation" | "Exhibition";
  meta: string;
  venue: string;
  guests: string;
  did: string;
  brief: string;
  built: string;
  result: string;
  look: { productSlug: string; name?: string; qty: number; x: number; y: number }[];
};

export const WORK: CaseStudy[] = [
  {
    slug: "awards-gala",
    title: "[Client] Awards Gala: a night in old",
    accent: "Hollywood",
    type: "Corporate",
    meta: "Corporate · Theming and staging",
    venue: "[Venue], Brisbane",
    guests: "[000]",
    did: "Theming, set build, staging, lighting",
    brief: "[Two or three sentences from Jodie on what the client wanted and the constraints.]",
    built: "[The concept, the custom pieces Scenery Makers built, and the stock used.]",
    result: "[A client quote or a number: guests, social reach, rebooked.]",
    look: [
      { productSlug: "gold-art-deco-arch", name: "Illuminated Treads - 600mm(h) x 2400mm(w)", qty: 1, x: 22, y: 30 },
      { productSlug: "black-velvet-lounge", name: "Bollards - Matt Black & Gold", qty: 2, x: 48, y: 62 },
      { productSlug: "mirror-cylinder-plinth", name: "Gunmetal Grey Mirrored Base 40cm", qty: 4, x: 66, y: 70 },
      { productSlug: "marquee-letter", name: "Carpet Runner - Red - 10 metre", qty: 5, x: 76, y: 22 },
    ],
  },
  {
    slug: "brand-pop-up",
    title: "[Brand] Pop-up: a street corner",
    accent: "reimagined",
    type: "Activation",
    meta: "Activation · Custom build",
    venue: "[Venue], Brisbane",
    guests: "[000]",
    did: "Concept, custom build, styling",
    brief: "[Brief placeholder.]",
    built: "[Build placeholder.]",
    result: "[Result placeholder.]",
    look: [
      { productSlug: "painted-flat-brick", name: "Flat - 2400mm x 1200mm", qty: 6, x: 30, y: 40 },
      { productSlug: "neon-sign-cheers", name: "Plinth - Painted Plinth - 400mm x 400mm x 1100mm(h)", qty: 1, x: 55, y: 25 },
      { productSlug: "disco-ball-500mm", name: "Dry Bar - White Resin", qty: 1, x: 70, y: 15 },
    ],
  },
  {
    slug: "expo-stand",
    title: "[Expo] Stand: built to",
    accent: "stop traffic",
    type: "Exhibition",
    meta: "Exhibition · Design and build",
    venue: "Brisbane Convention and Exhibition Centre",
    guests: "[000]",
    did: "Stand design, build, graphics",
    brief: "[Brief placeholder.]",
    built: "[Build placeholder.]",
    result: "[Result placeholder.]",
    look: [
      { productSlug: "hedge-wall-panel", name: "Green Wall Panels - 500mm x 500mm", qty: 4, x: 25, y: 45 },
      { productSlug: "cocktail-bar-white-gloss", name: "Modular Bar Curved 1200 X 600 X 1100 H", qty: 1, x: 60, y: 65 },
    ],
  },
  {
    slug: "school-formal",
    title: "[School] Formal: the roaring",
    accent: "twenties",
    type: "Gala",
    meta: "Gala · Styling and lighting",
    venue: "[Venue], Gold Coast",
    guests: "[000]",
    did: "Styling, lighting",
    brief: "[Brief placeholder.]",
    built: "[Build placeholder.]",
    result: "[Result placeholder.]",
    look: [
      { productSlug: "giant-champagne-glass", name: "Curtain - Gold Velvet - 3000mm x 3000mm", qty: 1, x: 35, y: 35 },
      { productSlug: "gold-candelabra-5-arm", name: "Votive - Gold Cut Crystal 1pc", qty: 20, x: 60, y: 60 },
      { productSlug: "sequin-table-runner-gold", name: "Bollard Rope - 2M Braided - Red (Gold)", qty: 20, x: 45, y: 75 },
    ],
  },
  {
    slug: "eoy-party",
    title: "[Client] EOY Party: into the",
    accent: "tropics",
    type: "Corporate",
    meta: "Corporate · Themed party",
    venue: "[Venue], Brisbane",
    guests: "[000]",
    did: "Theming, styling",
    brief: "[Brief placeholder.]",
    built: "[Build placeholder.]",
    result: "[Result placeholder.]",
    look: [
      { productSlug: "tropical-palm-in-planter", name: "Chair - White Americana Folding Lawn Chair", qty: 10, x: 20, y: 40 },
      { productSlug: "rattan-peacock-chair", name: "Stool - White High Backed Pump", qty: 2, x: 55, y: 60 },
    ],
  },
  {
    slug: "venue-christmas",
    title: "[Venue] Christmas: a winter",
    accent: "wonderland",
    type: "Gala",
    meta: "Seasonal · Theming",
    venue: "[Venue], Brisbane",
    guests: "[000]",
    did: "Seasonal theming",
    brief: "[Brief placeholder.]",
    built: "[Build placeholder.]",
    result: "[Result placeholder.]",
    look: [
      { productSlug: "flocked-christmas-tree", name: "Santa Throne - resin", qty: 2, x: 30, y: 35 },
      { productSlug: "giant-candy-cane", name: "Fairy Lights - 20m Warm", qty: 4, x: 65, y: 55 },
    ],
  },
];

