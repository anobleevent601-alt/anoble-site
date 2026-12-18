import type { Metadata } from "next";
import Link from "next/link";
import { ActivationForm } from "@/components/ActivationForm";
import { Picture } from "@/components/Picture";
import { WORK } from "@/data/work";

export const metadata: Metadata = {
  title: "Brand Activations Brisbane: Pop-ups, Launches and Exhibition Stands",
  description:
    "Custom brand activations, pop-ups, product launches, sampling spaces and exhibition stands, designed and built in our Brisbane workshop. Tell us the idea and get a custom quote.",
  alternates: { canonical: "/activations" },
};

/** Rotating 3D showcase at the top. Swap labels for real photos as they arrive. */
const SHOWCASE = [
  { t: "Brand pop-up", k: "Activation", img: "Activation photo 1" },
  { t: "Expo stand", k: "Exhibition", img: "Activation photo 2" },
  { t: "Product launch", k: "Launch", img: "Activation photo 3" },
  { t: "Festival bar", k: "Sponsorship", img: "Activation photo 4" },
  { t: "Giant props", k: "Installation", img: "Activation photo 5" },
  { t: "Sampling space", k: "Brand experience", img: "Activation photo 6" },
  { t: "Touring set", k: "Roadshow", img: "Activation photo 7" },
  { t: "Photo moment", k: "Installation", img: "Activation photo 8" },
];

const TYPES = [
  { t: "Pop-ups and retail", d: "Short-run shops and branded spaces that feel permanent, built to bump in overnight." },
  { t: "Product launches", d: "Reveal moments, staging and theming that put the product at the centre of the room." },
  { t: "Sampling and brand experiences", d: "Spaces people queue for, with flow, storage and staff areas planned in." },
  { t: "Exhibition and trade show stands", d: "Custom stands with joinery, graphics, lighting and AV, plus install and pack-down." },
  { t: "Festivals and sponsorship", d: "Weatherproof builds for outdoor sites, bars, lounges and sponsor zones." },
  { t: "Photo moments and installations", d: "Sculptures, giant props and backdrops made to be photographed and shared." },
  { t: "Roadshows and touring builds", d: "Modular sets designed to pack flat, travel well and rebuild fast." },
  { t: "Anything else", d: "If you can imagine it, we'll work out how to build it." },
];

const STEPS = [
  { t: "Brief", d: "Tell us the idea, the audience and what success looks like. Rough is fine." },
  { t: "Concept", d: "Our designers come back with a concept, 3D visuals and a custom quote." },
  { t: "Build", d: "Carpenters, scenic artists and fabricators make it in our Brisbane workshop." },
  { t: "Install and run", d: "We deliver, install, light and pack it down. You enjoy the moment." },
];

const CAPABILITIES = [
  "Timber and metal fabrication",
  "CNC routing",
  "Scenic construction and theatrical flats",
  "Custom props and sculpting",
  "Faux finishes and scenic art",
  "Electrical, lighting and AV",
  "Rigging and transport",
  "Project management end to end",
];

export default function ActivationsPage() {
  const activationWork = WORK.filter((w) => w.type === "Activation" || w.type === "Exhibition");
  return (
    <>
      <section className="wrap stack" style={{ paddingTop: 40, paddingBottom: 32, ["--gap" as string]: "20px" }}>
        <p className="crumbs">
          <Link href="/services">Services</Link> / Activations
        </p>
        <h1 className="title">
          Activations
        </h1>
        <p className="lead" style={{ maxWidth: 820 }}>
          Brand experiences people stop for, step into and share. We design, build and run activations of every shape and size, all from one team and one workshop, and every one is custom quoted.
        </p>
        <div className="row" style={{ ["--gap" as string]: "10px" }}>
          <a href="#quote" className="btn btn--red">Get a custom quote</a>
          <a href="#work" className="btn btn--line">See activations we&apos;ve built</a>
        </div>
      </section>

      <section className="ring-stage" aria-label="Activations we've built">
        <div className="ring" style={{ ["--n" as string]: SHOWCASE.length }}>
          {SHOWCASE.map((c, i) => (
            <figure key={c.t} className="ring__card" style={{ ["--i" as string]: i }}>
              <Picture alt={c.t} label={c.img} variant="dark" style={{ position: "absolute", inset: 0, borderRadius: 0 }} />
              <figcaption>
                <span className="eyebrow" style={{ color: "rgba(255,255,255,.8)" }}>{c.k}</span>
                <span className="h h--m">{c.t}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="round panel-cherry">
        <div className="wrap section stack" style={{ ["--gap" as string]: "32px" }}>
          <h2 className="h h--xl">
            What we <span className="acc">build</span>
          </h2>
          <div className="grid grid--fit" style={{ ["--min" as string]: "250px" }}>
            {TYPES.map((x, i) => (
              <div key={x.t} className="act-type">
                <span className="eyebrow eyebrow--red">{String(i + 1).padStart(2, "0")}</span>
                <p className="h h--m" style={{ margin: 0 }}>{x.t}</p>
                <p className="small" style={{ margin: 0 }}>{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section" style={{ display: "flex", flexWrap: "wrap", gap: 48 }}>
        <div className="stack" style={{ flex: "1 1 420px" }}>
          <h2 className="h h--l">
            Made in our <span className="acc">workshop</span>
          </h2>
          <p style={{ margin: 0, maxWidth: 560 }}>
            Behind every activation is a team of designers, sculptors, scenic artists, prop makers and carpenters. Because we build in house, we control the quality, the timeline and the finish, from the first 3D visual to the final pack-down.
          </p>
        </div>
        <ul className="ticks" style={{ flex: "1 1 360px", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
          {CAPABILITIES.map((c) => <li key={c}>{c}</li>)}
        </ul>
      </section>

      <section className="wrap" style={{ paddingBottom: 64 }}>
        <p className="eyebrow" style={{ marginBottom: 16 }}>How it works</p>
        <ol className="howto">
          {STEPS.map((s, i) => (
            <li key={s.t}>
              <span className="h h--xl" style={{ color: "var(--red)" }}>{i + 1}</span>
              <p className="h h--m" style={{ margin: 0 }}>{s.t}</p>
              <p className="small" style={{ margin: 0 }}>{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {activationWork.length > 0 && (
        <section id="work" className="wrap stack" style={{ paddingBottom: 64, ["--gap" as string]: "24px", scrollMarginTop: 100 }}>
          <h2 className="h h--l">
            Recent <span className="acc">activations</span>
          </h2>
          <div className="grid grid--fit" style={{ ["--min" as string]: "300px" }}>
            {activationWork.map((w) => (
              <Link key={w.slug} href={`/work/${w.slug}`} className="wk stack" style={{ ["--gap" as string]: "8px" }}>
                <Picture alt={w.title} label={`${w.title} ${w.accent}`} style={{ aspectRatio: "4 / 3" }} />
                <p className="h h--m" style={{ margin: 0 }}>{w.title} <span className="acc">{w.accent}</span></p>
                <p className="eyebrow">{w.meta}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="quote" className="round panel-warm" style={{ scrollMarginTop: 90 }}>
        <div className="wrap section" style={{ display: "flex", flexWrap: "wrap", gap: 48 }}>
          <div className="stack" style={{ flex: "1 1 320px" }}>
            <h2 className="h h--xl">
              Custom <span className="acc">quote</span>
            </h2>
            <p style={{ margin: 0, maxWidth: 420 }}>
              Every activation is different, so every quote is too. Share what you can and our team will come back to talk it through.
            </p>
          </div>
          <div style={{ flex: "2 1 560px" }}>
            <ActivationForm />
          </div>
        </div>
      </section>
    </>
  );
}
