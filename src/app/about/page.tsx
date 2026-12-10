import type { Metadata } from "next";
import { Picture } from "@/components/Picture";
import { DELIVERY_ZONES, PICKUP, SHOP, SITE } from "@/config/site";
import { money } from "@/lib/format";

export const metadata: Metadata = {
  title: "About, hire terms and FAQs",
  description: "Meet the A Noble Event team in Meadowbrook, and read our hire terms, delivery zones and FAQs.",
};

const FAQS = [
  ["Do I pay online?", "No. You send a quote request, our team checks stock and sends you a quote. Accept it and we send the invoice."],
  ["Is there a bond?", SHOP.bond === null ? "No bond. A damage waiver is added to your quote by our team." : `A bond of ${money(SHOP.bond)} applies.`],
  ["How is hire priced?", `Prices are ${SHOP.rateLabel}, which covers a ${SHOP.rateExplainer.replace(", ex GST", "")}. Prices are ${SHOP.pricesIncludeGst ? "inc" : "ex"} GST.`],
  ["Why do some items say “Price on request”?", "Some pieces are priced per job. Add them to your quote and we'll price them for you."],
  ["Can I see stock before I hire?", `Yes. Book a time to visit the warehouse at ${SITE.address.line1}, ${SITE.address.suburb}.`],
  ["Can you set it all up?", "Yes. Choose “Delivery with set-up” on your quote and we'll quote trucks, crew and install."],
];

export default function AboutPage() {
  return (
    <>
      <section className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 40, alignItems: "flex-end", padding: "40px var(--gutter) 56px" }}>
        <div style={{ flex: "1 1 480px" }} className="stack">
          <h1 className="title">About us</h1>
          <p className="lead">
            [Jodie&apos;s story: how A Noble Event started, the team, and the warehouse in Meadowbrook. Two or three short paragraphs.]
          </p>
          <p style={{ margin: 0 }}>Our sister company, {SITE.sisterCompany.name}, builds theatrical sets and large-scale scenery.</p>
        </div>
        <Picture alt="" label="Team in the warehouse" style={{ flex: "1 1 420px", aspectRatio: "4 / 3" }} />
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
