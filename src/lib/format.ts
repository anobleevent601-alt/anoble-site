import { DELIVERY_ZONES, SHOP, type DeliveryZone } from "@/config/site";
import type { EventDates } from "@/lib/rms/types";

export const money = (n: number) =>
  "$" + n.toLocaleString("en-AU", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

export function priceLabel(price: number | null, opts: { short?: boolean } = {}) {
  if (!SHOP.showPrices || price === null) return SHOP.priceOnRequestLabel;
  return opts.short ? `from ${money(price)} / event` : `${money(price)} ${SHOP.rateLabel}`;
}

export function zoneForPostcode(postcode: string): DeliveryZone | null {
  const n = Number(postcode);
  if (!/^\d{4}$/.test(postcode)) return null;
  return DELIVERY_ZONES.find((z) => z.postcodes.some(([a, b]) => n >= a && n <= b)) ?? null;
}

const d = (iso: string) => new Date(iso + "T00:00:00");

export function formatDates(dates: EventDates | null, style: "short" | "long" = "short") {
  if (!dates) return "Event dates";
  const a = d(dates.start);
  const b = d(dates.end);
  const opts: Intl.DateTimeFormatOptions =
    style === "long" ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short" };
  const sameYear = a.getFullYear() === b.getFullYear();
  const left = a.toLocaleDateString("en-AU", opts);
  const right = b.toLocaleDateString("en-AU", { ...opts, year: style === "long" || !sameYear ? "numeric" : undefined });
  if (dates.start === dates.end) return right;
  return `${left} to ${right}`;
}
