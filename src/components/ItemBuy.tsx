"use client";

import Link from "next/link";
import { useState } from "react";
import { SHOP } from "@/config/site";
import type { Product } from "@/lib/rms/types";
import { toCartProduct, useQuote } from "./QuoteProvider";

/** Quantity and "Add to quote" on the item page. No stock levels are shown. */
export function ItemBuy({ product }: { product: Product }) {
  const { add, lines } = useQuote();
  const [qty, setQty] = useState(1);
  const inQuote = lines.find((l) => l.product.id === product.id);
  const max = SHOP.maxQtyPerLine;

  return (
    <div className="stack" style={{ ["--gap" as string]: "16px" }}>

      {product.accessories?.length ? (
        <p style={{ margin: 0, fontSize: 14 }}>
          Comes with: {product.accessories.map((a) => `${a.qty} × ${a.name.toLowerCase()}`).join(", ")} (added to your quote automatically).
        </p>
      ) : null}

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
