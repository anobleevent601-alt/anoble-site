import type { Metadata } from "next";
import Link from "next/link";
import { Picture } from "@/components/Picture";
import { SITE } from "@/config/site";
import { SERVICES } from "@/data/work";

export const metadata: Metadata = {
  title: "Services",
  description: "Event management, theming and set design, staging and lighting, and brand activations from one team in Brisbane.",
};

const DETAIL: Record<string, string[]> = {
  "event-management": ["Concept to pack-down", "Suppliers, venues and run sheets", "On-site event managers"],
  theming: ["Concepts and renders", "Custom set and prop builds", "Install and styling crews"],
  staging: ["Stages, risers and truss", "Lighting design and operation", "Audio and vision"],
  activations: ["Pop-ups and brand moments", "Exhibition stands", "Photo moments people share"],
  "scenery-makers": ["Theatrical scenery", "Large-scale fabrication", "Touring sets"],
};

export default function ServicesPage() {
  return (
    <>
      <section className="wrap stack" style={{ paddingTop: 40, paddingBottom: 40, ["--gap" as string]: "20px" }}>
        <h1 className="title">Services</h1>
        <p className="lead">One team designs, builds, delivers and runs it. That means fewer handovers, and a room that looks like the render.</p>
      </section>
      {SERVICES.map((s, i) => (
        <section key={s.slug} id={s.slug} className={i % 2 ? "round panel-warm" : ""} style={{ scrollMarginTop: 100 }}>
          <div className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 40, alignItems: "center", padding: "56px var(--gutter)", flexDirection: i % 2 ? "row-reverse" : "row" }}>
            <div style={{ flex: "1 1 380px" }} className="stack">
              <p className="eyebrow eyebrow--red">0{i + 1}</p>
              <h2 className="h h--l">{s.t}</h2>
              <p style={{ margin: 0, fontSize: 17, maxWidth: 480 }}>{s.d}</p>
              <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.8 }}>
                {DETAIL[s.slug]?.map((d) => <li key={d}>{d}</li>)}
              </ul>
              {s.slug === "scenery-makers" ? (
                <a href={SITE.sisterCompany.url} className="btn btn--line" style={{ alignSelf: "flex-start" }}>Visit {SITE.sisterCompany.name} ↗</a>
              ) : (
                <Link href="/contact" className="btn btn--ink" style={{ alignSelf: "flex-start" }}>Talk to us about {s.t.toLowerCase().replace(" + ", " and ")}</Link>
              )}
            </div>
            <Picture alt="" label={`${s.t} photo`} style={{ flex: "1 1 420px", aspectRatio: "4 / 3" }} />
          </div>
        </section>
      ))}
    </>
  );
}
