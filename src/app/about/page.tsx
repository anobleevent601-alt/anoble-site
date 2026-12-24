import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { faqLd } from "@/lib/seo";
import { LogoWall } from "@/components/Partners";
import { Picture } from "@/components/Picture";
import { DELIVERY_ZONES, PICKUP, SHOP, SITE } from "@/config/site";
import { ABOUT, ANTI_SLAVERY, CLIENTS, SUSTAINABILITY, TEAM, TEAM_INTRO } from "@/data/copy";
import { money } from "@/lib/format";
import { headshot, hero, photo } from "@/lib/photos";
import { TEAM_XMAS_COUNT } from "@/data/jobs";

/** Workshop shots from the client library (HERO SHOTS folder numbers). */
const WORKSHOP = [99, 91, 114, 126, 89, 128, 107, 135];

export const metadata: Metadata = {
  title: { absolute: "About A Noble Event: Brisbane Event Styling and Production Team" },
  description:
    "Meet the A Noble Event team: event management, styling, production and fabrication specialists in Brisbane. Plus our clients, sustainability commitment, hire terms and FAQs.",
  alternates: { canonical: "/about" },
};

const FAQS = [
  ["Do I pay online?", "No. You send a quote request, our team reviews it and sends you a quote. Accept it and we send the invoice."],
  ["Is everything on the site available?", "Everything on the site can be quoted. Our team confirms your items and dates when they send your quote."],
  ["Is there a bond?", SHOP.bond === null ? "No bond. A damage waiver is added to your quote by our team." : `A bond of ${money(SHOP.bond)} applies.`],
  ["How is hire priced?", `Prices are ${SHOP.rateLabel}, which covers a ${SHOP.rateExplainer.replace(", ex GST", "")}. Prices are ${SHOP.pricesIncludeGst ? "inc" : "ex"} GST.`],
  ["Why do some items say \u201cPrice on request\u201d?", "Some pieces are priced per job. Add them to your quote and we'll price them for you."],
  ["Can I see stock before I hire?", "Yes. Book a time to visit our Brisbane warehouse and we'll send you the address."],
  ["Can you set it all up?", "Yes. Choose \u201cDelivery with set-up\u201d on your quote and we'll quote trucks, crew and install."],
];

export default function AboutPage() {
  return (
    <>
      <section className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 48, alignItems: "flex-start", padding: "40px var(--gutter) 56px" }}>
        <div style={{ flex: "1 1 520px" }} className="stack">
          <h1 className="title">About us</h1>
          <p className="lead">{ABOUT[0]}</p>
          {ABOUT.slice(1).map((p, i) => (
            <p key={i} style={{ margin: 0, maxWidth: 640 }}>{p}</p>
          ))}
          <p style={{ margin: 0 }}>
            Our sister company, <a href={SITE.sisterCompany.url} style={{ textDecoration: "underline" }}>{SITE.sisterCompany.name}</a>, builds theatrical sets and large-scale scenery.
          </p>
        </div>
        <Picture src={hero(10)} alt="A Noble Event stage and theming" label="Event photo" style={{ flex: "1 1 400px", aspectRatio: "4 / 5" }} />
      </section>

      <section id="team" className="round panel-warm" style={{ scrollMarginTop: 100 }}>
        <div className="wrap section stack" style={{ ["--gap" as string]: "32px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 40 }}>
            <h2 className="h h--xl" style={{ flex: "1 1 280px" }}>
              Team <span className="acc">Noble</span>
            </h2>
            <div className="stack" style={{ flex: "2 1 520px" }}>
              {TEAM_INTRO.map((p, i) => (
                <p key={i} style={{ margin: 0 }}>{p}</p>
              ))}
            </div>
          </div>
          <div className="grid grid--fit grid--team" style={{ ["--min" as string]: "250px" }}>
            {TEAM.map((m) => (
              <article key={m.name} className="person">
                <Picture src={headshot(m.name)} alt={m.name} label={m.name.split(" ").map((x) => x[0]).join("")} style={{ aspectRatio: "4 / 5", fontSize: 56 }} />
                <div className="stack" style={{ ["--gap" as string]: "4px", padding: "14px 4px 0" }}>
                  <h3 className="h h--m" style={{ margin: 0 }}>{m.name}</h3>
                  <p className="eyebrow eyebrow--red" style={{ letterSpacing: ".04em" }}>{m.role}</p>
                </div>
                {!m.bio[0]?.startsWith("[") && <details className="person__bio">
                  <summary>Read bio</summary>
                  {m.bio.map((b, i) => (
                    <p key={i} className="small">{b}</p>
                  ))}
                </details>}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section stack" style={{ ["--gap" as string]: "24px" }}>
        <div className="row between end" style={{ gap: 20 }}>
          <h2 className="h h--xl">
            In the <span className="acc">workshop</span>
          </h2>
          <p style={{ margin: 0, maxWidth: 420 }}>
            Sets, props and stands are designed, built and painted by our own team in Brisbane.
          </p>
        </div>
        <div className="gallery gallery--four">
          {WORKSHOP.map((n) => (
            <a key={n} href={hero(n)} className="gallery__item">
              <img src={hero(n, true)} alt="Our team building in the workshop" loading="lazy" />
            </a>
          ))}
        </div>
        {TEAM_XMAS_COUNT > 0 && (
          <>
            <p className="eyebrow" style={{ marginTop: 16 }}>Team Noble, off the clock</p>
            <div className="ig-grid" aria-label="Team photos">
              {Array.from({ length: TEAM_XMAS_COUNT }, (_, i) => (
                <a key={i} href={photo("team-xmas", i)} className="ig-tile">
                  <img src={photo("team-xmas", i, true)} alt="The A Noble Event team" loading="lazy" />
                </a>
              ))}
            </div>
          </>
        )}
      </section>

      <section id="clients" className="wrap section stack" style={{ ["--gap" as string]: "32px", scrollMarginTop: 100 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 40 }}>
          <h2 className="h h--xl" style={{ flex: "1 1 280px" }}>
            Our <span className="acc">clients</span>
          </h2>
          <div className="stack" style={{ flex: "2 1 520px" }}>
            {CLIENTS.map((p, i) => (
              <p key={i} style={{ margin: 0 }}>{p}</p>
            ))}
          </div>
        </div>
        <LogoWall />
      </section>

      <section id="sustainability" className="round panel-cherry" style={{ scrollMarginTop: 100 }}>
        <div className="wrap section" style={{ display: "flex", flexWrap: "wrap", gap: 40 }}>
          <div className="stack" style={{ flex: "1 1 320px" }}>
            <h2 className="h h--l">
              Sustainability <span className="acc">commitment</span>
            </h2>
            <p style={{ margin: 0, color: "#ddd" }}>{SUSTAINABILITY.intro}</p>
          </div>
          <div className="stack" style={{ flex: "2 1 520px" }}>
            {SUSTAINABILITY.points.map(([t, d]) => (
              <div key={t} style={{ borderTop: "1px solid var(--cherry-line)", paddingTop: 14 }}>
                <p style={{ margin: 0, fontWeight: 600 }}>{t}</p>
                <p className="small" style={{ margin: "4px 0 0", color: "#ccc" }}>{d}</p>
              </div>
            ))}
            <p style={{ margin: "8px 0 0", color: "#ddd" }}>{SUSTAINABILITY.close}</p>
          </div>
        </div>
      </section>

      <section id="anti-slavery" className="wrap section" style={{ display: "flex", flexWrap: "wrap", gap: 40, scrollMarginTop: 100 }}>
        <h2 className="h h--l" style={{ flex: "1 1 280px" }}>
          Our commitment to <span className="acc">anti-slavery</span>
        </h2>
        <div className="stack" style={{ flex: "2 1 520px" }}>
          {ANTI_SLAVERY.map((p, i) => (
            <p key={i} style={{ margin: 0 }}>{p}</p>
          ))}
        </div>
      </section>

      <section id="hire-terms" className="round panel-warm" style={{ scrollMarginTop: 100 }}>
        <div className="wrap" style={{ padding: "56px var(--gutter)", display: "flex", flexWrap: "wrap", gap: 40 }}>
          <h2 className="h h--l" style={{ flex: "1 1 280px" }}>
            Hire <span className="acc">terms</span>
          </h2>
          <div style={{ flex: "2 1 520px" }} className="stack">
            <p className="notice notice--grey" style={{ margin: 0, background: "#fff" }}>
              [Placeholder. A Noble Event to supply their full hire terms: cancellations, damage and loss, cleaning, late returns, and the damage waiver.]
            </p>
            <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.8 }}>
              <li>A quote request is not a booking. Your booking is confirmed when you accept our quote.</li>
              <li>Prices are {SHOP.rateLabel}, {SHOP.rateExplainer}.</li>
              <li>{SHOP.bond === null ? "No bond." : `Bond: ${money(SHOP.bond)}.`} A damage waiver is added to every quote by our team.</li>
              <li>Items must be returned clean and in the condition they were hired.</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="delivery" className="wrap" style={{ padding: "56px var(--gutter)", display: "flex", flexWrap: "wrap", gap: 40, scrollMarginTop: 100 }}>
        <h2 className="h h--l" style={{ flex: "1 1 280px" }}>
          Delivery <span className="acc">zones</span>
        </h2>
        <div style={{ flex: "2 1 520px" }}>
          {DELIVERY_ZONES.map((z) => (
            <div key={z.id} className="sum" style={{ fontSize: 16 }}>
              <span>{z.name} van run</span>
              <b>{money(z.price)}</b>
            </div>
          ))}
          <div className="sum" style={{ fontSize: 16 }}>
            <span>{PICKUP.label}</span>
            <b>Free</b>
          </div>
          <div className="sum" style={{ fontSize: 16 }}>
            <span>Trucks, installs and crew</span>
            <b>We quote</b>
          </div>
          <p className="small muted">Van prices cover delivery and collection. Your postcode sets the zone on the quote page.</p>
        </div>
      </section>

      <JsonLd data={faqLd(FAQS.map(([q, a]) => ({ q, a })))} />
      <section id="faqs" className="round panel-cherry" style={{ scrollMarginTop: 100 }}>
        <div className="wrap" style={{ padding: "56px var(--gutter)", display: "flex", flexWrap: "wrap", gap: 40 }}>
          <h2 className="h h--l" style={{ flex: "1 1 280px" }}>
            FAQs
          </h2>
          <div style={{ flex: "2 1 520px" }}>
            {FAQS.map(([q, a]) => (
              <details key={q} style={{ borderTop: "1px solid var(--cherry-line)", padding: "16px 0" }}>
                <summary style={{ cursor: "pointer", fontWeight: 600, fontSize: 18 }}>{q}</summary>
                <p style={{ margin: "10px 0 0", color: "#ddd" }}>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
