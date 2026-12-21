import { JOBS, type Job } from "@/data/jobs";

/** Path to a converted client photo. `i` counts from 0; `small` is the 560px grid version. */
export function photo(folder: string, i: number, small = false) {
  return `/photos/${folder}/${String(i + 1).padStart(2, "0")}${small ? "-s" : ""}.webp`;
}

/** Curated "HERO SHOTS" folder, by the file number shown in the review sheet (01, 02 ...). */
export function hero(n: number, small = false) {
  return photo("hero-hero-shots", n - 1, small);
}

export function jobBySlug(slug: string): Job | undefined {
  return JOBS.find((j) => j.slug === slug);
}

/** Staff headshots, keyed by the name used in the team copy. */
const TEAM_FILES: Record<string, number> = {
  "Cynthia": 1,
  "Tony Noble": 2,
  "James Kenny": 3,
  "Mark Porter": 4,
  "Kylee Noble": 5,
  "Lee Stretton": 6,
  "Paul Rowell": 7,
  "Marcelle Haigh": 8,
  "Jodie McDonald": 9,
};

export function headshot(name: string) {
  const n = TEAM_FILES[name];
  return n ? photo("team", n - 1) : undefined;
}

/** Cover photo for a case study or job folder. */
export function coverOf(folder: string, small = true) {
  const j = jobBySlug(folder);
  return j && j.dims.length ? photo(folder, j.cover, small) : undefined;
}

/** All photos in a job folder, cover first. */
export function photosOf(folder: string) {
  const j = jobBySlug(folder);
  if (!j) return [];
  const all = j.dims.map(([w, h], i) => ({ src: photo(folder, i), thumb: photo(folder, i, true), w, h, i }));
  return [all[j.cover], ...all.filter((p) => p.i !== j.cover)];
}
