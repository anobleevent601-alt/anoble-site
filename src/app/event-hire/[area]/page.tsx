import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LandingView } from "@/components/LandingView";
import { AREA_LANDINGS, findLanding } from "@/data/landing";

export const revalidate = 3600;
export const dynamicParams = false;

type Props = { params: Promise<{ area: string }> };

export function generateStaticParams() {
  return AREA_LANDINGS.map((l) => ({ area: l.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = findLanding((await params).area);
  if (!l || l.kind !== "area") return {};
  const url = `/event-hire/${l.slug}`;
  return { title: l.title, description: l.description, alternates: { canonical: url }, openGraph: { title: l.title, description: l.description, url } };
}

export default async function AreaLandingPage({ params }: Props) {
  const l = findLanding((await params).area);
  if (!l || l.kind !== "area") notFound();
  return <LandingView landing={l} />;
}
