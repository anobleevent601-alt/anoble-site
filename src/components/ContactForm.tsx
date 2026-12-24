"use client";

import { useState } from "react";
import { Turnstile, humanToken, resetTurnstile } from "./Turnstile";

export function ContactForm({ about }: { about?: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [ref, setRef] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    const r = await fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "project",
        contact: { name: f.get("name"), email: f.get("email"), phone: f.get("phone") || undefined },
        eventDate: f.get("date") || undefined,
        venue: f.get("venue") || undefined,
        budget: f.get("budget") || undefined,
        notes: `${f.get("service")}\n${f.get("notes")}`,
        website: f.get("website"),
        human: humanToken(f),
      }),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!r?.ok) {
      setError(j.error ?? "Something went wrong. Please call us instead.");
      setStatus("idle");
      resetTurnstile();
      return;
    }
    setRef(j.reference);
    setStatus("sent");
  }

  if (status === "sent")
    return (
      <div role="status" className="stack">
        <p className="h h--m">Thanks, we&apos;ve <span className="acc">got it</span></p>
        <p style={{ margin: 0 }}>Your reference is <b>{ref}</b>. We&apos;ll be in touch within one business day.</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="fields">
      <label className="field">Name<input name="name" required autoComplete="name" /></label>
      <label className="field">Email<input name="email" type="email" required autoComplete="email" /></label>
      <label className="field">Phone<input name="phone" type="tel" autoComplete="tel" /></label>
      <label className="field">
        What do you need?
        <select name="service" defaultValue={about ? "Hire question" : "Creative and event styling"}>
          <option>Creative and event styling</option>
          <option>Production, staging and audio visual</option>
          <option>Exhibition stand</option>
          <option>Brand activation</option>
          <option>Event strategy and management</option>
          <option>Hire question</option>
          <option>Something else</option>
        </select>
      </label>
      <label className="field">Event date<input name="date" type="date" /></label>
      <label className="field">Venue<input name="venue" /></label>
      <label className="field">
        <span>Budget <span className="hint">(rough is fine)</span></span>
        <select name="budget">
          <option value="">Not sure yet</option>
          <option>Under $5k</option>
          <option>$5k to $20k</option>
          <option>$20k to $50k</option>
          <option>$50k+</option>
        </select>
      </label>
      <label className="field" style={{ gridColumn: "1 / -1" }}>
        Tell us about it
        <textarea name="notes" required defaultValue={about ? `About: ${about}\n` : ""} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />
      <Turnstile />
      {error && <p role="alert" style={{ gridColumn: "1 / -1", color: "var(--red-text)", margin: 0 }}>{error}</p>}
      <div style={{ gridColumn: "1 / -1" }}>
        <button className="btn btn--red" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send brief"}</button>
      </div>
    </form>
  );
}
