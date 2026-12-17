import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { Picture } from "@/components/Picture";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact: start a project",
  description: "Tell us about your event, or visit our warehouse in Meadowbrook.",
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ about?: string }> }) {
  const { about } = await searchParams;
  const addr = `${SITE.address.line1}, ${SITE.address.suburb} ${SITE.address.state} ${SITE.address.postcode}`;
  return (
    <>
      <section className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 48, padding: "40px var(--gutter) 64px" }}>
        <div style={{ flex: "1 1 340px" }} className="stack">
          <h1 className="title">Start a project</h1>
          <p className="lead">Tell us the date, the room and the feeling you&apos;re after. We&apos;ll come back with ideas and a plan.</p>
          <div className="stack small" style={{ ["--gap" as string]: "4px", marginTop: 12, fontSize: 15 }}>
            <a href={`tel:${SITE.phone.replace(/[^\d+]/g, "")}`}><b>{SITE.phone}</b></a>
            {SITE.email && <a href={`mailto:${SITE.email}`}>{SITE.email}</a>}
          </div>
        </div>
        <div style={{ flex: "2 1 560px" }}>
          <ContactForm about={about?.slice(0, 120)} />
        </div>
      </section>
      <section className="round panel-warm">
        <div className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 40, alignItems: "center", padding: "56px var(--gutter)" }}>
          <div style={{ flex: "1 1 340px" }} className="stack">
            <h2 className="h h--l">
              Visit the <span className="acc">warehouse</span>
            </h2>
            <p style={{ margin: 0 }}>{addr}</p>
            <p className="small muted" style={{ margin: 0 }}>[Opening hours. Visits by appointment?]</p>
            <a className="btn btn--ink" style={{ alignSelf: "flex-start" }} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`} rel="noopener">
              Get directions ↗
            </a>
          </div>
          <Picture alt="" label="Warehouse photo or map" style={{ flex: "1 1 420px", aspectRatio: "16 / 9" }} />
        </div>
      </section>
    </>
  );
}
