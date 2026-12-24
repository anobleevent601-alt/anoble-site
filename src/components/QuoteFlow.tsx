"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { DELIVERY_ZONES, PICKUP, SHOP, SITE } from "@/config/site";
import { TOO_BIG, UPLOADS, WRONG_TYPE, allowedFile, shrinkImage } from "@/lib/uploads";
import { formatDates, money, priceLabel, zoneForPostcode } from "@/lib/format";
import { CheckIcon } from "./icons";
import { Picture } from "./Picture";
import { useQuote } from "./QuoteProvider";
import { Turnstile, humanToken, resetTurnstile } from "./Turnstile";

type Step = 1 | 2 | 3;
type DeliveryKind = "van" | "install" | "pickup";

const STEPS = ["Quote list", "Event details", "Sent"];
const DRAFT_KEY = "ane-draft-id";

export function QuoteFlow() {
  const q = useQuote();
  const [step, setStep] = useState<Step>(1);
  const [kind, setKind] = useState<DeliveryKind>("van");
  const [postcode, setPostcode] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ ref: string; name: string; dates: string; emailed: boolean } | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [over, setOver] = useState(false);
  const [fileError, setFileError] = useState("");
  const [more, setMore] = useState(false);

  const zone = kind === "van" ? zoneForPostcode(postcode) : null;

  // "You left something in your quote" reminder (one email, opt-out by unticking).
  const [remind, setRemind] = useState(true);
  const draftId = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    draftId.current = localStorage.getItem(DRAFT_KEY);
    const restore = new URLSearchParams(window.location.search).get("restore");
    if (!restore || !q.ready) return;
    window.history.replaceState(null, "", "/quote");
    fetch(`/api/quote/draft?id=${encodeURIComponent(restore)}`)
      .then((r) => r.json())
      .then((j) => {
        if (!j.lines?.length) return;
        draftId.current = restore;
        localStorage.setItem(DRAFT_KEY, restore);
        const have = new Set(q.lines.map((l) => l.product.id));
        q.addMany(j.lines.filter((l: { product: { id: string } }) => !have.has(l.product.id)));
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.ready]);

  async function addFiles(picked: File[]) {
    const ok = picked.filter((x) => allowedFile(x.name));
    const next = [...files, ...(await Promise.all(ok.map(shrinkImage)))].slice(0, UPLOADS.maxFiles);
    if (next.reduce((a, x) => a + x.size, 0) > UPLOADS.maxTotalBytes) return setFileError(TOO_BIG);
    setFiles(next);
    setFileError(ok.length < picked.length ? WRONG_TYPE : "");
  }

  async function saveDraft() {
    const f = formRef.current;
    if (!f || !remind || !q.lines.length) return;
    const email = (f.elements.namedItem("email") as HTMLInputElement | null)?.value.trim();
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return;
    const name = (f.elements.namedItem("name") as HTMLInputElement | null)?.value.trim() || undefined;
    const r = await fetch("/api/quote/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: draftId.current ?? undefined, email, name, lines: q.lines.map((l) => ({ id: l.product.id, qty: l.qty })) }),
    }).catch(() => null);
    const j = r?.ok ? await r.json().catch(() => ({})) : {};
    if (j.id) {
      draftId.current = j.id;
      localStorage.setItem(DRAFT_KEY, j.id);
    }
  }

  function toggleRemind(on: boolean) {
    setRemind(on);
    if (!on && draftId.current) {
      fetch(`/api/quote/draft?id=${draftId.current}`, { method: "DELETE" }).catch(() => {});
      draftId.current = null;
      localStorage.removeItem(DRAFT_KEY);
    }
  }

  const totals = useMemo(() => {
    const priced = q.lines.filter((l) => l.product.price !== null);
    const hire = priced.reduce((a, l) => a + (l.product.price ?? 0) * l.qty, 0);
    const poa = q.lines.length - priced.length;
    const delivery = kind === "van" ? zone?.price ?? null : kind === "pickup" ? 0 : null;
    return { hire, poa, delivery, grand: hire + (delivery ?? 0) };
  }, [q.lines, kind, zone]);


  if (!q.ready) return <div className="wrap section">Loading your quote…</div>;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const event = String(f.get("eventDate") || "");
    const dates = { start: String(f.get("bumpIn") || event), event, end: String(f.get("bumpOut") || event) };
    if (!event || dates.start > event || dates.end < event) {
      setMore(true); // the other two dates are in there
      setError("Check your dates: bump-in must be on or before the event, and bump-out on or after it.");
      return;
    }
    q.setDates(dates);
    setSending(true);
    setError("");
    const body = {
      contact: { name: f.get("name"), company: f.get("company") || undefined, email: f.get("email"), phone: f.get("phone") },
      dates,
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
      website: f.get("website"), // honeypot
      human: humanToken(f),
      draftId: draftId.current ?? undefined,
    };
    try {
      const payload = new FormData();
      payload.set("data", JSON.stringify(body));
      files.forEach((x) => payload.append("files", x));
      const r = await fetch("/api/quote", { method: "POST", body: payload });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ?? `Your request hasn't been sent. Please try again, or call us on ${SITE.phone}.`);
      setSent({ ref: j.reference, name: String(f.get("name")).split(" ")[0], dates: formatDates(dates, "long"), emailed: !!j.emailed });
      q.clear();
      localStorage.removeItem(DRAFT_KEY);
      draftId.current = null;
      setStep(3);
      window.scrollTo({ top: 0 });
    } catch (err) {
      resetTurnstile();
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
                  return (
                    <div key={l.product.id} className="qline">
                      <Picture variant="tile" src={l.product.image} alt="" label="No photo yet" style={{ width: "100%", aspectRatio: "1", borderRadius: 14 }} />
                      <div>
                        <Link href={`/hire/item/${l.product.slug}`} style={{ fontWeight: 600 }}>{l.product.name}</Link>
                        <p className="small muted" style={{ margin: "2px 0 0" }}>
                          {[l.product.size, priceLabel(l.product.price)].filter(Boolean).join(" · ")}
                        </p>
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
              <p className="small" style={{ margin: 0 }}>One event rate. Dates go in on the next step.</p>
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
        <form ref={formRef} onSubmit={submit} className="stack" style={{ maxWidth: 880, ["--gap" as string]: "28px" }}>
          <h1 className="title">
            Event details
          </h1>
          <p className="lead" style={{ margin: 0 }}>Seven quick details. Anything you&apos;re not sure of, we&apos;ll sort out with you.</p>
          <fieldset>
            <legend>Contact</legend>
            <div className="fields">
              <label className="field">Full name<input name="name" required minLength={2} autoComplete="name" onBlur={saveDraft} /></label>
              <label className="field">Email<input name="email" type="email" required autoComplete="email" onBlur={saveDraft} /></label>
              <label className="field">Phone<input name="phone" type="tel" required minLength={6} autoComplete="tel" /></label>
            </div>
            <label className="check small" style={{ margin: 0 }}>
              <input type="checkbox" checked={remind} onChange={(e) => toggleRemind(e.target.checked)} />
              Save my list and email me one reminder if I don&apos;t finish
            </label>
          </fieldset>
          <fieldset>
            <legend>Event</legend>
            <div className="fields">
              <label className="field">Event date<input name="eventDate" type="date" required min={new Date().toISOString().slice(0, 10)} defaultValue={q.dates?.event} /></label>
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
              <label className="field" style={{ gridColumn: "1 / -1" }}>
                Venue name and address
                <input name="venue" required minLength={3} autoComplete="street-address" />
              </label>
            </div>
          </fieldset>
          <label className="field">
            <span>Anything else? Access, stairs, theme, colours <span className="hint">(optional)</span></span>
            <textarea name="notes" />
          </label>
          <details className="more" open={more} onToggle={(e) => setMore(e.currentTarget.open)}>
            <summary>Add more details <span className="hint">(optional: company, guests, delivery dates and times)</span></summary>
            <div className="fields" style={{ paddingTop: 16 }}>
              <label className="field">Company<input name="company" autoComplete="organization" /></label>
              <label className="field"><span>Guests <span className="hint">(approx.)</span></span><input name="guests" inputMode="numeric" maxLength={20} /></label>
              {/* Only prefilled when they differ, so a new event date isn't held back by an old one. */}
              <label className="field"><span>Bump-in or delivery date <span className="hint">(if different)</span></span><input name="bumpIn" type="date" defaultValue={q.dates && q.dates.start !== q.dates.event ? q.dates.start : undefined} /></label>
              <label className="field"><span>Bump-out or collection date <span className="hint">(if different)</span></span><input name="bumpOut" type="date" defaultValue={q.dates && q.dates.end !== q.dates.event ? q.dates.end : undefined} /></label>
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
          </details>
          <div>
            <label
              className={`dropzone ${over ? "is-over" : ""}`}
              style={{ display: "block" }}
              onDragOver={(e) => { e.preventDefault(); setOver(true); }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); void addFiles(Array.from(e.dataTransfer.files)); }}
            >
              Add a mood board, floor plan or brief (optional). PDF or photos, up to 5 files
              <input type="file" multiple accept={UPLOADS.accept} className="sr-only" onChange={(e) => { void addFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
            </label>
            {fileError && <p className="small" role="alert" style={{ margin: "8px 0 0", color: "var(--red-text)" }}>{fileError}</p>}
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
          <Turnstile />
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
            Thanks {sent.name}. Your reference is <b>{sent.ref}</b>
            {sent.emailed ? <> and we&apos;ve emailed you a copy</> : null}. What happens next:
          </p>
          <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7 }}>
            <li>Our team reviews your list for {sent.dates} and prices any &ldquo;on request&rdquo; items.</li>
            <li>We add delivery and the damage waiver, then send your quote within {SHOP.quoteTurnaround}.</li>
            <li>Happy with it? We lock in your booking and send the invoice.</li>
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
