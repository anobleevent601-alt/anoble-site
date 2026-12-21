import type { Metadata } from "next";
import Link from "next/link";
import { Picture } from "@/components/Picture";
import { SITE } from "@/config/site";
import { INTRO, SERVICES } from "@/data/copy";
import { AREA_LANDINGS, SERVICE_LANDINGS, landingHref } from "@/data/landing";

export const metadata: Metadata = {
  title: "Event Services Brisbane: Styling and Production",
  description:
    "Creative event styling, staging, lighting and audio visual production, exhibition stands, brand activations and full event management from one Brisbane team.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <section className="wrap stack" style={{ paddingTop: 40, paddingBottom: 24, ["--gap" as string]: "20px" }}>
        <h1 className="title">Services</h1>
        <p className="lead" style={{ maxWidth: 860 }}>{INTRO}</p>
        <nav className="row" style={{ ["--gap" as string]: "8px" }} aria-label="Services on this page">
          {SERVICES.map((s) => (
            <a key={s.slug} href={`#${s.slug}`} className="chip chip--line">
              {s.t}
            </a>
          ))}
        </nav>
      </section>
      {SERVICES.map((s, i) => (
        <section key={s.slug} id={s.slug} className={i % 2 ? "round panel-warm" : ""} style={{ scrollMarginTop: 100 }}>
          <div className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 48, alignItems: "flex-start", padding: "64px var(--gutter)", flexDirection: i % 2 ? "row-reverse" : "row" }}>
            <div style={{ flex: "1 1 460px" }} className="stack">
              <p className="eyebrow eyebrow--red">0{i + 1}</p>
              <h2 className="h h--l">{s.t}</h2>
              {s.body.map((b, k) => (
                <p key={k} style={{ margin: 0, fontSize: k === 0 ? 18 : 16, maxWidth: 620 }}>{b}</p>
              ))}
              <div className="row" style={{ ["--gap" as string]: "10px", marginTop: 8 }}>
                <Link href={s.cta.href} className="btn btn--ink">{s.cta.label}</Link>
                {s.cta.href !== "/contact" && <Link href="/contact" className="btn btn--line">Get in touch</Link>}
              </div>
            </div>
            <div style={{ flex: "1 1 380px" }} className="stack">
              <Picture src={s.src} alt={`${s.t} by A Noble Event`} label={s.img} style={{ aspectRatio: "4 / 3" }} />
              <ul className="ticks">
                {s.points.map((d) => <li key={d}>{d}</li>)}
              </ul>
              <nav className="row" style={{ ["--gap" as string]: "8px" }} aria-label={`More on ${s.t}`}>
                {SERVICE_LANDINGS.filter((l) => l.service === s.slug).map((l) => (
                  <Link key={l.slug} href={landingHref(l)} className="chip chip--line">{l.name} →</Link>
                ))}
              </nav>
            </div>
          </div>
        </section>
      ))}
      <section className="wrap stack" style={{ paddingTop: 56, ["--gap" as string]: "12px" }}>
        <h2 className="h h--m">
          Where we <span className="acc">work</span>
        </h2>
        <p style={{ margin: 0, maxWidth: 680 }}>
          From our Brisbane warehouse and workshop we deliver events across South East Queensland and around Australia.
        </p>
        <nav className="row" style={{ ["--gap" as string]: "8px" }} aria-label="Areas">
          {AREA_LANDINGS.map((l) => (
            <Link key={l.slug} href={landingHref(l)} className="chip chip--line">Event hire {l.name}</Link>
          ))}
        </nav>
      </section>
      <section className="wrap section">
        <div className="row between end" style={{ gap: 20, borderTop: "2px solid var(--ink)", paddingTop: 28 }}>
          <p style={{ margin: 0, maxWidth: 620 }}>
            Bigger builds and theatrical scenery come from our sister company, {SITE.sisterCompany.name}, made in the same Brisbane workshop.
          </p>
          <a href={SITE.sisterCompany.url} className="btn btn--line">Visit {SITE.sisterCompany.name} ↗</a>
        </div>
      </section>
    </>
  );
}
