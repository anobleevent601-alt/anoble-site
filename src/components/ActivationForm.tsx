"use client";

import { useState } from "react";
import { Turnstile, humanToken, resetTurnstile } from "./Turnstile";

export const ACTIVATION_TYPES = [
  "Pop-up or retail space",
  "Product launch",
  "Sampling or brand experience",
  "Exhibition or trade show stand",
  "Festival or sponsorship space",
  "Photo moment or installation",
  "Roadshow or touring build",
  "Something else",
];

/** Custom quote request for activations. Emails the team via /api/enquiry. */
export function ActivationForm() {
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
        kind: "activation",
        contact: { name: f.get("name"), email: f.get("email"), phone: f.get("phone") || undefined },
        company: f.get("company") || undefined,
        activationType: f.get("type") || undefined,
        eventDate: f.get("date") || undefined,
        location: f.get("location") || undefined,
        audience: f.get("audience") || undefined,
        budget: f.get("budget") || undefined,
        notes: f.get("notes"),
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
        <p className="h h--m">
          Thanks, your brief is <span className="acc">in</span>
        </p>
        <p style={{ margin: 0 }}>
          Your reference is <b>{ref}</b>. Our team will be in touch to talk it through and build your custom quote.
        </p>
      </div>
    );

  return (
    <form onSubmit={submit} className="fields">
      <label className="field">Name<input name="name" required autoComplete="name" /></label>
      <label className="field">Company or brand<input name="company" autoComplete="organization" /></label>
      <label className="field">Email<input name="email" type="email" required autoComplete="email" /></label>
      <label className="field">Phone<input name="phone" type="tel" autoComplete="tel" /></label>
      <label className="field">
        What kind of activation?
        <select name="type" defaultValue={ACTIVATION_TYPES[0]}>
          {ACTIVATION_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label className="field">Date or season<input name="date" placeholder="e.g. March 2027" /></label>
      <label className="field">Location or venue<input name="location" placeholder="City, venue or shopping centre" /></label>
      <label className="field">
        Expected audience
        <select name="audience" defaultValue="">
          <option value="">Not sure yet</option>
          <option>Under 200</option>
          <option>200 to 1,000</option>
          <option>1,000 to 10,000</option>
          <option>10,000+</option>
        </select>
      </label>
      <label className="field">
        <span>Budget <span className="hint">(rough is fine)</span></span>
        <select name="budget" defaultValue="">
          <option value="">Not sure yet</option>
          <option>Under $10k</option>
          <option>$10k to $30k</option>
          <option>$30k to $75k</option>
          <option>$75k+</option>
        </select>
      </label>
      <label className="field" style={{ gridColumn: "1 / -1" }}>
        Tell us the idea
        <textarea name="notes" required placeholder="What should people feel, do or share? Any brand guidelines, sizes or must-haves?" />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />
      <Turnstile />
      {error && <p role="alert" style={{ gridColumn: "1 / -1", color: "var(--red-text)", margin: 0 }}>{error}</p>}
      <div style={{ gridColumn: "1 / -1" }}>
        <button className="btn btn--red" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Request a custom quote"}
        </button>
      </div>
    </form>
  );
}
