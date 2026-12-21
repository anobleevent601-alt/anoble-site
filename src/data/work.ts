/**
 * Case studies and every job from the client photo library.
 * `look` lists the hire pieces visible in the cover photo ("shop the look"),
 * with hotspot positions as % of the photo. `name` matches the Current RMS product.
 */
import { JOBS, type JobType } from "./jobs";

export type CaseStudy = {
  slug: string;
  /** Photo folder under /public/photos (see data/jobs.ts). */
  photos: string;
  title: string;
  accent: string; // last word, set in the light accent style
  type: JobType;
  meta: string;
  year: string;
  featured?: boolean;
  venue?: string;
  guests?: string;
  did?: string;
  brief?: string;
  built?: string;
  result?: string;
  look: { productSlug: string; name?: string; qty: number; x: number; y: number }[];
};

/**
 * Featured case studies: real jobs from the client photo library (21 Dec 2026).
 * Brief, build and result copy still to come from Jodie. Look dots are placed
 * on the cover photo; only pieces that match a Current RMS name are shown.
 */
const FEATURED: CaseStudy[] = [
  {
    slug: "spar-hollywood-gala",
    photos: "spar-hollywood-gala",
    title: "SPAR Hollywood Gala: a night in old",
    accent: "Hollywood",
    type: "Gala",
    year: "2024",
    featured: true,
    meta: "Gala · Theming, staging and styling",
    venue: "[Venue], Gold Coast",
    did: "Theming, set build, staging, lighting, styling",
    brief: "[Two or three sentences from Jodie on what SPAR wanted.]",
    built: "[The red-curtain entrance, Hollywood letters, Oscar statues and film-strip walkway.]",
    result: "[A client quote or a number.]",
    look: [
      { productSlug: "", name: "Carpet Runner - Red - 10 metre", qty: 1, x: 42, y: 88 },
    ],
  },
  {
    slug: "herbalife-2026",
    photos: "herbalife-2026",
    title: "Herbalife 2026: a night in",
    accent: "Miami",
    type: "Activation",
    year: "2026",
    featured: true,
    meta: "Activation · Neon theming and VIP lounge",
    did: "Concept, custom build, lighting, styling",
    brief: "[Brief from Jodie.]",
    built: "[Neon tunnel entry, truss grid, Miami Beach VIP lounge.]",
    result: "[Result from Jodie.]",
    look: [],
  },
  {
    slug: "coca-cola-x-fifa",
    photos: "coca-cola-x-fifa",
    title: "Coca-Cola x FIFA: built to",
    accent: "stop traffic",
    type: "Exhibition",
    year: "2026",
    featured: true,
    meta: "Exhibition · Design and build",
    did: "Stand design, build, graphics",
    brief: "[Brief from Jodie.]",
    built: "[Build from Jodie.]",
    result: "[Result from Jodie.]",
    look: [],
  },
  {
    slug: "spar-tropical-welcome",
    photos: "spar-tropical-welcome",
    title: "SPAR Welcome: into the",
    accent: "tropics",
    type: "Corporate",
    year: "2024",
    featured: true,
    meta: "Corporate · Themed welcome night",
    did: "Theming, styling, staging",
    brief: "[Brief from Jodie.]",
    built: "[Build from Jodie.]",
    result: "[Result from Jodie.]",
    look: [],
  },
  {
    slug: "gartner-winterfest",
    photos: "gartner-winners-circle-winterfest",
    title: "Gartner Winners Circle: a winter",
    accent: "wonderland",
    type: "Gala",
    year: "2026",
    featured: true,
    meta: "Gala · Theming and set build",
    did: "Theming, set build, styling",
    brief: "[Brief from Jodie.]",
    built: "[Ski lodge, log bar, snow forest and ice throne.]",
    result: "[Result from Jodie.]",
    look: [
      { productSlug: "", name: "Fairy Lights - 20m Warm", qty: 4, x: 50, y: 14 },
    ],
  },
];

const featuredFolders = new Set(FEATURED.map((f) => f.photos));

/** Every other job in the library, newest first, with its photos and no write-up yet. */
const ALL_JOBS: CaseStudy[] = JOBS.filter((j) => !featuredFolders.has(j.slug))
  .map((j) => ({
    slug: j.slug,
    photos: j.slug,
    title: j.title,
    accent: "",
    type: j.type,
    year: j.year,
    meta: `${j.type} · ${j.year}`,
    look: [],
  }))
  .sort((a, b) => b.year.localeCompare(a.year));

export const WORK: CaseStudy[] = [...FEATURED, ...ALL_JOBS];
export const FEATURED_WORK = FEATURED;
