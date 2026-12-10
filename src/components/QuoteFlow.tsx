"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DELIVERY_ZONES, PICKUP, SHOP } from "@/config/site";
import { formatDates, money, priceLabel, zoneForPostcode } from "@/lib/format";
import { CheckIcon } from "./icons";
import { Picture } from "./Picture";
import { availabilityBadge, useAvailability, useQuote } from "./QuoteProvider";

type Step = 1 | 2 | 3;
type DeliveryKind = "van" | "install" | "pickup";

const STEPS = ["Quote list", "Event details", "Sent"];

export function QuoteFlow() {
  const q = useQuote();
  const [step, setStep] = useState<Step>(1);
  const [kind, setKind] = useState<DeliveryKind>("van");
  const [postcode, setPostcode] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ ref: string; name: string; dates: string } | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [over, setOver] = useState(false);

  const avail = useAvailability(q.lines.map((l) => l.product.id));
  const zone = kind === "van" ? zoneForPostcode(postcode) : null;

  const totals = useMemo(() => {
    const priced = q.lines.filter((l) => l.product.price !== null);
    const hire = priced.reduce((a, l) => a + (l.product.price ?? 0) * l.qty, 0);
    const poa = q.lines.length - priced.length;
    const delivery = kind === "van" ? zone?.price ?? null : kind === "pickup" ? 0 : null;
    return { hire, poa, delivery, grand: hire + (delivery ?? 0) };
  }, [q.lines, kind, zone]);

  const issues = q.lines.filter((l) => {
    const a = avail?.[l.product.id];
    return a && l.qty > a.available;
  });

  if (!q.ready) return <div className="wrap section">Loading your quote…</div>;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!q.dates) {
      setError("Add your event dates first (top of the page).");
      q.setDatesOpen(true);
      window.scrollTo({ top: 0 });
      return;
    }
    const f = new FormData(e.currentTarget);
    setSending(true);
    setError("");
    const body = {
      contact: { name: f.get("name"), company: f.get("company") || undefined, email: f.get("email"), phone: f.get("phone") },
      dates: q.dates,
      event: {
        type: f.get("type"),
        guests: f.get("guests") || undefined,
        venue: f.get("venue"),
        deliveryTime: f.get("deliveryTime") || undefined,
        collectionTime: f.get("collectionTime") || undefined,
        notes: f.get("notes") || undefined,
      },
      delivery: kind === "van" ? { kind, postcode, zoneId: zone?.id ?? null } : { kind },
      lines: q.lines.map((l) => ({ productId: l.product.id, qty: l.qty })),
      attachments: files.map((x) => ({ name: x.name, size: x.size })),
      website: f.get("website"), // honeypot
    };
    try {
      const r = await fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Something went wrong. Please try again or call us.");
      setSent({ ref: j.reference, name: String(f.get("name")).split(" ")[0], dates: formatDates(q.dates, "long") });
      q.clear();
      setStep(3);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="wrap stack" style={{ ["--gap" as string]: "28px", paddingTop: 28, paddingBottom: 72 }}>
      <ol className="steps" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i + 1 === step ? "step" : undefined} className={i + 1 < step ? "is-done" : ""}>
            <span>{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>

      {step === 1 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 40, alignItems: "flex-start" }}>
          <div style={{ flex: "999 1 560px", minWidth: 0 }}>
            <h1 className="title" style={{ marginBottom: 12 }}>
              Your quote
            </h1>
            {q.lines.length === 0 ? (
              <div className="stack" style={{ paddingTop: 16 }}>
                <p className="lead">Your quote list is empty. Browse the hire shop and add pieces, or shop a look from our work.</p>
                <div className="row">
                  <Link href="/hire" className="btn btn--red">Browse hire stock</Link>
                  <Link href="/work" className="btn btn--line">See our work</Link>
                </div>
              </div>
            ) : (
              <>
                {q.lines.map((l) => {
                  const a = avail?.[l.product.id];
                  const badge = availabilityBadge(a);
                  const short = a && l.qty > a.available;
                  return (
                    <div key={l.product.id} className="qline">
                      <Picture variant="tile" alt="" label="Photo" style={{ width: "100%", aspectRatio: "1", borderRadius: 14 }} />
                      <div>
                        <Link href={`/hire/item/${l.product.slug}`} style={{ fontWeight: 600 }}>{l.product.name}</Link>
                        <p className="small muted" style={{ margin: "2px 0 0" }}>
                          {[l.product.size, priceLabel(l.product.price)].filter(Boolean).join(" · ")}
                        </p>
                        {badge && (
                          <p className="small" style={{ margin: "2px 0 0", fontWeight: 600, color: short || badge.tone === "out" ? "var(--red-text)" : "var(--ok)" }}>
                            {short ? (a!.available === 0 ? "Booked out for your dates" : `Only ${a!.available} free for your dates`) : badge.label}
                          </p>
                        )}
                        {l.product.accessories?.map((x) => (
                          <p key={x.name} className="small muted" style={{ margin: "2px 0 0" }}>
                            + {x.qty * l.qty} × {x.name.toLowerCase()} included automatically
                          </p>
                        ))}
                      </div>
                      <div className="qline__meta row" style={{ gap: 16 }}>
                        <div className="stepper" role="group" aria-label={`Quantity of ${l.product.name}`}>
                          <button onClick={() => q.setQty(l.product.id, l.qty - 1)} aria-label="Fewer">−</button>
                          <input
                            inputMode="numeric"
                            aria-label="Quantity"
                            value={l.qty}
                            onChange={(e) => {
                              const n = parseInt(e.target.value, 10);
                              if (Number.isFinite(n) && n > 0) q.setQty(l.product.id, n);
                            }}
                          />
                          <button onClick={() => q.setQty(l.product.id, l.qty + 1)} aria-label="More">+</button>
                        </div>
                        <b style={{ minWidth: 64, textAlign: "right" }}>
                          {SHOP.showPrices && l.product.price !== null ? money(l.product.price * l.qty) : "POA"}
                        </b>
                        <button onClick={() => q.remove(l.product.id)} className="small" style={{ background: "none", border: 0, textDecoration: "underline", cursor: "pointer", color: "var(--muted)" }}>
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
                <Link href="/hire" className="btn btn--line" style={{ marginTop: 20 }}>+ Keep browsing</Link>
              </>
            )}
          </div>

          {q.lines.length > 0 && (
            <aside className="panel-warm stack" style={{ flex: "1 1 340px", borderRadius: 24, padding: 28, ["--gap" as string]: "14px", position: "sticky", top: 96 }}>
              <h2 className="h h--m">Estimate</h2>
              <p className="small" style={{ margin: 0 }}>
                {q.dates ? <>{formatDates(q.dates, "long")} · one event rate </> : <>No event dates yet. </>}
                <button onClick={() => { q.setDatesOpen(true); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ background: "none", border: 0, padding: 0, textDecoration: "underline", cursor: "pointer" }}>
                  {q.dates ? "Change" : "Add dates"}
                </button>
              </p>
              {issues.length > 0 && (
                <p className="notice notice--warn" style={{ margin: 0 }}>
                  {issues.length} {issues.length === 1 ? "item is" : "items are"} short for your dates. You can still send the request and we&apos;ll suggest alternatives.
                </p>
              )}
              <div>
                {SHOP.showPrices && (
                  <div className="sum">
                    <span>Hire ({q.count} items)</span>
                    <b>{money(totals.hire)}</b>
                  </div>
                )}
                {totals.poa > 0 && (
                  <div className="sum">
                    <span>{SHOP.priceOnRequestLabel}</span>
                    <span>{totals.poa} {totals.poa === 1 ? "item" : "items"}, we&apos;ll price {totals.poa === 1 ? "it" : "them"}</span>
                  </div>
                )}
              </div>

              <fieldset role="radiogroup" aria-label="Delivery or pickup">
                <legend style={{ fontSize: 15, marginBottom: 8 }}>Delivery or pickup</legend>
                {(
                  [
                    { k: "van", t: "Van delivery and collection", s: DELIVERY_ZONES.map((z) => `${z.name} ${money(z.price)}`).join(" · "), p: zone ? money(zone.price) : "By area" },
                    { k: "install", t: "Delivery with set-up", s: "Trucks, installs and crew", p: "We quote" },
                    { k: "pickup", t: PICKUP.label, s: PICKUP.detail, p: "Free" },
                  ] as const
                ).map((o) => (
                  <button key={o.k} type="button" role="radio" aria-checked={kind === o.k} className="opt" onClick={() => setKind(o.k)}>
                    <span>
                      <b style={{ fontSize: 14 }}>{o.t}</b>
                      <small>{o.s}</small>
                    </span>
                    <b style={{ fontSize: 14 }}>{o.p}</b>
                  </button>
                ))}
                {kind === "van" && (
                  <label className="field">
                    Venue postcode
                    <input inputMode="numeric" maxLength={4} value={postcode} onChange={(e) => setPostcode(e.target.value.replace(/\D/g, ""))} placeholder="e.g. 4217" />
                    <span className="hint" aria-live="polite">
                      {postcode.length === 4 ? (zone ? `${zone.name} run` : "Outside our usual runs. We'll quote delivery.") : "We use it to estimate the van run."}
                    </span>
                  </label>
                )}
              </fieldset>

              <div>
                <div className="sum">
                  <span>Delivery estimate</span>
                  <b>{totals.delivery === null ? (kind === "install" ? "We quote" : "Add postcode") : totals.delivery === 0 ? "Free" : money(totals.delivery)}</b>
                </div>
                <div className="sum">
                  <span>Damage waiver</span>
                  <span>
                    {SHOP.damageWaiver.mode === "percent" && SHOP.showPrices
                      ? money((totals.hire * SHOP.damageWaiver.percent) / 100)
                      : "added by our team"}
                  </span>
                </div>
                {SHOP.showPrices && (
                  <div className="sum sum--total">
                    <span>Estimate, {SHOP.pricesIncludeGst ? "inc" : "ex"} GST</span>
                    <span>
                      {money(totals.grand + (SHOP.damageWaiver.mode === "percent" ? (totals.hire * SHOP.damageWaiver.percent) / 100 : 0))}
                      {totals.delivery === null || totals.poa ? " +" : ""}
                    </span>
                  </div>
                )}
              </div>
              <button className="btn btn--red btn--block" onClick={() => { setStep(2); window.scrollTo({ top: 0 }); }}>
                Continue to details
              </button>
              <p className="small muted" style={{ margin: 0 }}>
                An estimate, not a booking. No payment {SHOP.bond === null ? "and no bond " : ""}online. Trucks, installs and crew are quoted by our team.
              </p>
            </aside>
          )}
        </div>
      )}

      {step === 2 && (
        <form onSubmit={submit} className="stack" style={{ maxWidth: 880, ["--gap" as string]: "28px" }}>
          <h1 className="title">
            Event details
          </h1>
          {!q.dates && (
            <button type="button" className="notice notice--warn" style={{ border: 0, cursor: "pointer", textAlign: "left" }} onClick={() => { q.setDatesOpen(true); window.scrollTo({ top: 0 }); }}>
              Add your event dates before sending →
            </button>
          )}
          <fieldset>
            <legend>Contact</legend>
            <div className="fields">
              <label className="field">Full name<input name="name" required autoComplete="name" /></label>
              <label className="field">Company <span className="hint">(optional)</span><input name="company" autoComplete="organization" /></label>
              <label className="field">Email<input name="email" type="email" required autoComplete="email" /></label>
              <label className="field">Phone<input name="phone" type="tel" required autoComplete="tel" /></label>
            </div>
            <p className="small muted" style={{ margin: 0 }}>We match you to your existing account by email, so returning clients don&apos;t start from scratch.</p>
          </fieldset>
          <fieldset>
            <legend>Event</legend>
            <div className="fields">
              <label className="field">
                Event type
                <select name="type">
                  <option>Corporate</option>
                  <option>Gala or awards</option>
                  <option>Brand activation</option>
                  <option>School formal</option>
                  <option>Wedding</option>
                  <option>Private</option>
                  <option>Other</option>
                </select>
              </label>
              <label className="field">Guests <span className="hint">(approx.)</span><input name="guests" inputMode="numeric" /></label>
              <label className="field" style={{ gridColumn: "1 / -1" }}>
                Venue name and address
                <input name="venue" required autoComplete="street-address" />
              </label>
              {kind !== "pickup" ? (
                <>
                  <label className="field">Delivery time<input name="deliveryTime" placeholder="e.g. Fri, 2 pm" /></label>
                  <label className="field">Collection time<input name="collectionTime" placeholder="e.g. Sun, 9 am" /></label>
                </>
              ) : (
                <>
                  <label className="field">Pickup time<input name="deliveryTime" placeholder="e.g. Fri, 10 am" /></label>
                  <label className="field">Return time<input name="collectionTime" placeholder="e.g. Mon, 10 am" /></label>
                </>
              )}
            </div>
          </fieldset>
          <label className="field">
            Anything else? Access, stairs, theme, colours
            <textarea name="notes" />
          </label>
          <div>
            <label
              className={`dropzone ${over ? "is-over" : ""}`}
              style={{ display: "block" }}
              onDragOver={(e) => { e.preventDefault(); setOver(true); }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); setFiles([...files, ...Array.from(e.dataTransfer.files)].slice(0, 5)); }}
            >
              Drop a mood board, floor plan or brief (PDF, JPG, PNG), or click to choose
              <input type="file" multiple accept=".pdf,image/*" className="sr-only" onChange={(e) => setFiles([...files, ...Array.from(e.target.files ?? [])].slice(0, 5))} />
            </label>
            {files.length > 0 && (
              <ul className="small" style={{ margin: "8px 0 0", paddingLeft: 18 }}>
                {files.map((x, i) => (
                  <li key={i}>
                    {x.name}{" "}
                    <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} style={{ background: "none", border: 0, textDecoration: "underline", cursor: "pointer" }}>
                      remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <label className="check">
            <input type="checkbox" required />
            <span>
              I&apos;ve read the <Link href="/about#hire-terms" target="_blank" style={{ textDecoration: "underline" }}>hire terms</Link>. I understand this is a quote request, not a booking.
            </span>
          </label>
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />
          {error && <p className="notice notice--warn" role="alert" style={{ margin: 0 }}>{error}</p>}
          <div className="row">
            <button type="button" className="btn btn--line" onClick={() => setStep(1)}>Back</button>
            <button className="btn btn--red" disabled={sending || q.lines.length === 0}>{sending ? "Sending…" : "Send quote request"}</button>
          </div>
        </form>
      )}

      {step === 3 && sent && (
        <div className="stack" style={{ maxWidth: 760, ["--gap" as string]: "20px" }} role="status">
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "var(--red)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CheckIcon size={28} color="#fff" />
          </div>
          <h1 className="title">
            Request sent
          </h1>
          <p className="lead">
            Thanks {sent.name}. Your reference is <b>{sent.ref}</b> and we&apos;ve emailed you a copy. What happens next:
          </p>
          <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7 }}>
            <li>Our team checks stock for {sent.dates} and prices any &ldquo;on request&rdquo; items.</li>
            <li>We add delivery and the damage waiver, then email your quote within {SHOP.quoteTurnaround}.</li>
            <li>Accept the quote and we&apos;ll lock in your booking and send the invoice.</li>
          </ol>
          <div className="row">
            <Link href="/work" className="btn btn--ink">Get inspired by our work</Link>
            <Link href="/" className="btn btn--line">Back to home</Link>
          </div>
        </div>
      )}
    </section>
  );
}
