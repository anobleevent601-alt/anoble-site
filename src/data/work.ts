/**
 * Case studies. All placeholders until Jodie picks projects and photos.
 * `look` lists the hire pieces visible in the hero shot ("shop the look"),
 * with hotspot positions as % of the photo.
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
  look: { productSlug: string; qty: number; x: number; y: number }[];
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
      { productSlug: "gold-art-deco-arch", qty: 1, x: 22, y: 30 },
      { productSlug: "black-velvet-lounge", qty: 2, x: 48, y: 62 },
      { productSlug: "mirror-cylinder-plinth", qty: 4, x: 66, y: 70 },
      { productSlug: "marquee-letter", qty: 5, x: 76, y: 22 },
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
      { productSlug: "painted-flat-brick", qty: 6, x: 30, y: 40 },
      { productSlug: "neon-sign-cheers", qty: 1, x: 55, y: 25 },
      { productSlug: "disco-ball-500mm", qty: 1, x: 70, y: 15 },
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
      { productSlug: "hedge-wall-panel", qty: 4, x: 25, y: 45 },
      { productSlug: "cocktail-bar-white-gloss", qty: 1, x: 60, y: 65 },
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
      { productSlug: "giant-champagne-glass", qty: 1, x: 35, y: 35 },
      { productSlug: "gold-candelabra-5-arm", qty: 20, x: 60, y: 60 },
      { productSlug: "sequin-table-runner-gold", qty: 20, x: 45, y: 75 },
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
      { productSlug: "tropical-palm-in-planter", qty: 10, x: 20, y: 40 },
      { productSlug: "rattan-peacock-chair", qty: 2, x: 55, y: 60 },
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
      { productSlug: "flocked-christmas-tree", qty: 2, x: 30, y: 35 },
      { productSlug: "giant-candy-cane", qty: 4, x: 65, y: 55 },
    ],
  },
];

export const SERVICES = [
  { slug: "event-management", t: "Event management", d: "Planning, suppliers and run sheets, on the day and every day before it." },
  { slug: "theming", t: "Theming + set design", d: "Concepts, renders and builds that turn a room into a world." },
  { slug: "staging", t: "Staging + lighting", d: "Stages, truss, lighting and production for any venue size." },
  { slug: "activations", t: "Activations", d: "Brand experiences people stop for, photograph and share." },
  { slug: "scenery-makers", t: "Scenery Makers", d: "Our sister company for theatrical and large-scale builds." },
];
