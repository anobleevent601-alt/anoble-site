"use client";

import { useState } from "react";
import type { Category, Product } from "@/lib/rms/types";
import { Picture } from "./Picture";
import { toCartProduct, useQuote } from "./QuoteProvider";
import { Turnstile, humanToken, resetTurnstile } from "./Turnstile";

export function ProductionBrowser({ products, groups }: { products: Product[]; groups: Category[] }) {
  const { enquiry, toggleEnquiry, clearEnquiry, dates } = useQuote();
  const [g, setG] = useState("all");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [ref, setRef] = useState("");
  const [error, setError] = useState("");
  const list = products.filter((p) => g === "all" || p.category === g);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    const body = {
      contact: { name: f.get("name"), email: f.get("email"), phone: f.get("phone") || undefined },
      eventDate: f.get("date"),
      venue: f.get("venue"),
      setting: f.get("setting"),
      power: f.get("power"),
      notes: f.get("notes") || undefined,
      productIds: enquiry.map((p) => p.id),
      website: f.get("website"), // honeypot
      human: humanToken(f),
    };
    try {
      const r = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Something went wrong");
      setRef(j.reference);
      setStatus("sent");
      clearEnquiry();
    } catch (err) {
      resetTurnstile();
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStatus("error");
    }
  }

  return (
    <>
      <div className="wrap row" style={{ ["--gap" as string]: "8px", paddingBottom: 24 }} role="group" aria-label="Production groups">
        <button className="chip chip--dark" aria-pressed={g === "all"} onClick={() => setG("all")}>All</button>
        {groups.map((c) => (
          <button key={c.slug} className="chip chip--dark" aria-pressed={g === c.slug} onClick={() => setG(c.slug)}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="wrap grid" style={{ ["--min" as string]: "220px", gap: "28px 20px", paddingBottom: 64 }}>
        {list.map((p) => {
          const on = enquiry.some((e) => e.id === p.id);
          return (
            <article key={p.id} className="card">
              <Picture variant="dark" alt={p.name} label={`${groups.find((c) => c.slug === p.category)?.name} photo`} style={{ aspectRatio: "1" }} />
              <p className="card__name" style={{ margin: 0 }}>{p.name}</p>
              <p className="small" style={{ margin: 0, color: "var(--cherry-muted)" }}>Price on enquiry</p>
              <button className={`btn btn--sm ${on ? "btn--grey" : "btn--white"}`} aria-pressed={on} onClick={() => toggleEnquiry(toCartProduct(p))}>
                {on ? "Shortlisted ✓" : "+ Add to enquiry"}
              </button>
            </article>
          );
        })}
      </div>

      <section id="brief" className="round" style={{ background: "#fff", color: "var(--ink)" }}>
        <div className="wrap" style={{ padding: "56px var(--gutter)", display: "flex", flexWrap: "wrap", gap: 40 }}>
          <div style={{ flex: "1 1 300px" }} className="stack">
            <h2 className="h h--l">
              Tell us about the <span className="acc">show</span>
            </h2>
            <p style={{ margin: 0 }}>
              {enquiry.length} {enquiry.length === 1 ? "item" : "items"} shortlisted. We&apos;ll come back with a scoped quote, including crew and power.
            </p>
            {enquiry.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14 }}>
                {enquiry.map((p) => (
                  <li key={p.id}>{p.name}</li>
                ))}
              </ul>
            )}
          </div>
          {status === "sent" ? (
            <div style={{ flex: "2 1 480px" }} className="stack" role="status">
              <p className="h h--m">Enquiry <span className="acc">sent</span></p>
              <p style={{ margin: 0 }}>
                Thanks. Your reference is <b>{ref}</b>. Our production team will be in touch to scope it.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="fields" style={{ flex: "2 1 480px" }}>
              <label className="field">Name<input name="name" required autoComplete="name" /></label>
              <label className="field">Email<input name="email" type="email" required autoComplete="email" /></label>
              <label className="field">Phone<input name="phone" type="tel" autoComplete="tel" /></label>
              <label className="field">Event date<input name="date" type="date" required defaultValue={dates?.event} /></label>
              <label className="field">Venue<input name="venue" required /></label>
              <label className="field">
                Indoor or outdoor
                <select name="setting"><option>Indoor</option><option>Outdoor</option><option>Both</option></select>
              </label>
              <label className="field">
                Power at venue
                <select name="power"><option>Not sure</option><option>Yes, 3-phase</option><option>Standard outlets only</option></select>
              </label>
              <label className="field" style={{ gridColumn: "1 / -1" }}>
                What&apos;s happening? Speeches, band, DJ, awards…
                <textarea name="notes" />
              </label>
              <Turnstile />
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />
              {error && <p className="field" role="alert" style={{ gridColumn: "1 / -1", color: "var(--red-text)", margin: 0 }}>{error}</p>}
              <div style={{ gridColumn: "1 / -1" }}>
                <button className="btn btn--red" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send enquiry"}</button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
