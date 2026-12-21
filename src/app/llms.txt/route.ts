import { DELIVERY_ZONES, SHOP, SITE } from "@/config/site";
import { ABOUT, SERVICES } from "@/data/copy";
import { AREA_LANDINGS, SERVICE_LANDINGS, landingHref } from "@/data/landing";
import { FEATURED_WORK, WORK } from "@/data/work";
import { getCatalog } from "@/lib/catalog";

/**
 * /llms.txt: a plain summary of the business for AI assistants and answer
 * engines (ChatGPT, Claude, Perplexity, Google AI Overviews), following
 * the llmstxt.org format. Built from the same data as the site.
 */
export const revalidate = 3600;

export async function GET() {
  const { products, categories } = await getCatalog();
  const u = (p: string) => `${SITE.url}${p}`;
  const counts = new Map<string, number>();
  for (const p of products) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  const groups = categories.filter((c) => counts.get(c.slug) && c.slug !== "item" && c.slug !== "production");

  const lines = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.name} is a full-service event company based in ${SITE.location.label}, Australia. It does event management, creative event styling and theming, staging, lighting and audio visual production, exhibition stand design and build, brand activations, theatre sets and event hire. Its hire shop lists ${products.length} items with prices; customers add items to a quote online and the team replies with pricing. Nothing is paid online.`,
    "",
    ABOUT[1],
    "",
    `- Location: ${SITE.location.label}. Works across Brisbane, the Gold Coast, Logan and South East Queensland, and on events around Australia.`,
    `- Phone: ${SITE.phone}`,
    `- Quotes: ${u("/quote")} (add items from the hire shop first). Reply within ${SHOP.quoteTurnaround}.`,
    `- Hire prices: per event, ${SHOP.rateExplainer}. Items without a price are "${SHOP.priceOnRequestLabel}".`,
    `- Delivery: van delivery by area (${DELIVERY_ZONES.map((z) => `${z.name} from $${z.price}`).join(", ")}), pick up in Brisbane, or installation by the crew.`,
    `- Sister company: ${SITE.sisterCompany.name} (theatrical scenery).`,
    "",
    "## Services",
    "",
    ...SERVICES.map((s) => `- [${s.t}](${u(`/services#${s.slug}`)}): ${s.short}`),
    ...SERVICE_LANDINGS.map((l) => `- [${l.title}](${u(landingHref(l))}): ${l.description}`),
    "",
    "## Areas",
    "",
    ...AREA_LANDINGS.map((l) => `- [${l.title}](${u(landingHref(l))}): ${l.description}`),
    "",
    "## Hire shop",
    "",
    `- [All event hire](${u("/hire")})`,
    ...groups.map((c) => `- [${c.name} hire](${u(`/hire/${c.slug}`)}): ${counts.get(c.slug)} items`),
    "",
    "## Work",
    "",
    `- [All ${WORK.length} jobs with photos](${u("/work")})`,
    ...FEATURED_WORK.map((w) => `- [${w.title.replace(/:.*$/, "")}](${u(`/work/${w.slug}`)}): ${w.meta}`),
    "",
    "## Optional",
    "",
    `- [About the team](${u("/about")})`,
    `- [Hire terms and delivery zones](${u("/about#hire-terms")})`,
    `- [Contact](${u("/contact")})`,
    `- [Sitemap](${u("/sitemap.xml")})`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
