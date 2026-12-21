"use client";

import Link from "next/link";
import { priceLabel } from "@/lib/format";
import type { Product } from "@/lib/rms/types";
import { Picture } from "./Picture";
import { toCartProduct, useQuote } from "./QuoteProvider";

export function ProductCard({ product, badge }: { product: Product; badge?: string }) {
  const { add, lines } = useQuote();
  const inQuote = lines.some((l) => l.product.id === product.id);
  const href = `/hire/item/${product.slug}`;

  return (
    <article className="card">
      <Link href={href} tabIndex={-1} aria-hidden="true" style={{ overflow: "hidden", borderRadius: 20, position: "relative" }}>
        <Picture className="card__img" variant="tile" src={product.images[0]} alt={product.name} label="Product photo" />
        {badge && <span className="card__badge">{badge}</span>}
      </Link>
      <Link href={href} className="card__name">
        {product.name}
      </Link>
      {badge && <span className="sr-only">{badge}</span>}
      {product.size && <p className="small muted" style={{ margin: 0 }}>{product.size}</p>}
      <div className="card__foot">
        <span style={{ fontSize: 14 }}>{priceLabel(product.price, { short: true })}</span>
        <button
          className={`btn btn--sm ${inQuote ? "btn--grey" : "btn--ink"}`}
          onClick={() => add(toCartProduct(product))}
          aria-label={`Add ${product.name} to quote`}
        >
          {inQuote ? "Added ✓" : "+ Quote"}
        </button>
      </div>
    </article>
  );
}
