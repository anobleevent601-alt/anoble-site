import type { Metadata } from "next";
import { QuoteFlow } from "@/components/QuoteFlow";

export const metadata: Metadata = { title: "Your quote", robots: { index: false } };

export default function QuotePage() {
  return <QuoteFlow />;
}
