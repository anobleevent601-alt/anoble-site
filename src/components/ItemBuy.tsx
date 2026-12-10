"use client";

import Link from "next/link";
import { useState } from "react";
import { SHOP } from "@/config/site";
import { formatDates } from "@/lib/format";
import type { Product } from "@/lib/rms/types";
import { CheckIcon } from "./icons";
import { toCartProduct, useAvailability, useQuote } from "./QuoteProvider";

/** Availability, quantity and "Add to quote" on the item page. */
export function ItemBuy({ product }: { product: Product }) {
  const { add, dates, setDatesOpen, lines } = useQuote();
  const avail = useAvailability([product.id])?.[product.id];
  const [qty, setQty] = useState(1);
  const inQuote = lines.find((l) => l.product.id === product.id);
  const max = Math.min(SHOP.maxQtyPerLine, avail ? Math.max(avail.available, 1) : product.stock || SHOP.maxQtyPerLine);
  const out = avail?.available === 0;

  const openDates = () => {
    setDatesOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="stack" style={{ ["--gap" as string]: "16px" }}>
      {!dates ? (
        <div className="notice notice--grey">
          <span>
            <b>{product.stock} in stock.</b> Add your event dates to check availability.{" "}
            <button onClick={openDates} style={{ background: "none", border: 0, padding: 0, textDecoration: "underline", cursor: "pointer" }}>
              Set dates
            </button>
          </span>
        </div>
      ) : !avail ? (
        <div className="notice notice--grey">Checking availability…</div>
      ) : out ? (
        <div className="notice notice--warn">
          <span>
            <b>Booked out</b> for {formatDates(dates, "long")}. <Link href={`/contact?about=${encodeURIComponent(product.name)}`} style={{ textDecoration: "underline" }}>Ask about alternatives</Link> or{" "}
            <button onClick={openDates} style={{ background: "none", border: 0, padding: 0, textDecoration: "underline", cursor: "pointer", color: "inherit" }}>change dates</button>.
          </span>
        </div>
      ) : (
        <div className="notice notice--ok">
          <CheckIcon color="var(--ok)" />
          <span>
            <b>
              {avail.available} of {avail.stock} available
            </b>{" "}
            for {formatDates(dates, "long")}.{" "}
            <button onClick={openDates} style={{ background: "none", border: 0, padding: 0, textDecoration: "underline", cursor: "pointer" }}>
              Change dates
            </button>
          </span>
        </div>
      )}

      {product.accessories?.length ? (
        <p style={{ margin: 0, fontSize: 14 }}>
          Comes with: {product.accessories.map((a) => `${a.qty} × ${a.name.toLowerCase()}`).join(", ")} (added to your quote automatically).
        </p>
      ) : null}

      {!out && (
        <div className="row" style={{ gap: 12, flexWrap: "nowrap" }}>
          <div className="stepper" role="group" aria-label="Quantity">
            <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Fewer">−</button>
            <input
              inputMode="numeric"
              aria-label="Quantity"
              value={qty}
              onChange={(e) => {
                const n = parseInt(e.target.value, 10);
                setQty(Number.isFinite(n) ? Math.max(1, Math.min(max, n)) : 1);
              }}
            />
            <button onClick={() => setQty(Math.min(max, qty + 1))} aria-label="More">+</button>
          </div>
          <button className="btn btn--red" style={{ flex: 1, minHeight: 48 }} onClick={() => add(toCartProduct(product), qty)}>
            {product.price === null ? "Add to quote, we'll price it" : "Add to quote"}
          </button>
        </div>
      )}
      {inQuote && (
        <p style={{ margin: 0, fontSize: 14 }}>
          {inQuote.qty} in your quote.{" "}
          <Link href="/quote" style={{ textDecoration: "underline", color: "var(--red-text)", fontWeight: 600 }}>
            Review quote →
          </Link>
        </p>
      )}
    </div>
  );
}
