"use client";

import Link from "next/link";
import { priceLabel } from "@/lib/format";
import type { Availability, Product } from "@/lib/rms/types";
import { Picture } from "./Picture";
import { availabilityBadge, toCartProduct, useQuote } from "./QuoteProvider";

export function ProductCard({ product, availability }: { product: Product; availability?: Availability }) {
  const { add, lines } = useQuote();
  const badge = availabilityBadge(availability);
  const out = badge?.tone === "out";
  const inQuote = lines.some((l) => l.product.id === product.id);
  const href = `/hire/item/${product.slug}`;

  return (
    <article className={`card ${out ? "is-out" : ""}`}>
      <Link href={href} tabIndex={-1} aria-hidden="true" style={{ overflow: "hidden", borderRadius: 20 }}>
        <Picture className="card__img" variant="tile" src={product.images[0]} alt={product.name} label="Product photo">
          {badge && <b className={`badge badge--${badge.tone}`}>{badge.label}</b>}
        </Picture>
      </Link>
      <Link href={href} className="card__name">
        {product.name}
      </Link>
      {product.size && <p className="small muted" style={{ margin: 0 }}>{product.size}</p>}
      <div className="card__foot">
        <span style={{ fontSize: 14 }}>{priceLabel(product.price, { short: true })}</span>
        {out ? (
          <Link href={`/contact?about=${encodeURIComponent(product.name)}`} className="btn btn--grey btn--sm">
            Ask us
          </Link>
        ) : (
          <button
            className={`btn btn--sm ${inQuote ? "btn--grey" : "btn--ink"}`}
            onClick={() => add(toCartProduct(product))}
            aria-label={`Add ${product.name} to quote`}
          >
            {inQuote ? "Added ✓" : product.price === null ? "+ Ask" : "+ Quote"}
          </button>
        )}
      </div>
    </article>
  );
}
