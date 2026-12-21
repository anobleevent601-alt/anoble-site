import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LandingView } from "@/components/LandingView";
import { SERVICE_LANDINGS, findLanding } from "@/data/landing";

export const revalidate = 3600;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SERVICE_LANDINGS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = findLanding((await params).slug);
  if (!l || l.kind !== "service") return {};
  const url = `/services/${l.slug}`;
  return { title: l.title, description: l.description, alternates: { canonical: url }, openGraph: { title: l.title, description: l.description, url } };
}

export default async function ServiceLandingPage({ params }: Props) {
  const l = findLanding((await params).slug);
  if (!l || l.kind !== "service") notFound();
  return <LandingView landing={l} />;
}
