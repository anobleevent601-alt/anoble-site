import type { Metadata } from "next";
import { InstagramFeed } from "@/components/InstagramFeed";
import { WorkGrid } from "@/components/WorkGrid";
import Link from "next/link";
import { WORK } from "@/data/work";
import { JOB_TYPE_SEO } from "@/data/landing";
import type { JobType } from "@/data/jobs";

export const metadata: Metadata = {
  title: "Our Work: Events, Activations and Exhibitions",
  description: "Corporate events, galas, brand activations and exhibitions themed, built and styled by A Noble Event in Brisbane and across Australia.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
    <section className="wrap stack" style={{ ["--gap" as string]: "32px", paddingTop: 40, paddingBottom: 72 }}>
      <div className="row between end" style={{ gap: 20 }}>
        <h1 className="title">Our work</h1>
        <p style={{ margin: 0, maxWidth: 420 }}>
          Every event here was designed, built and installed by our team. Open one to see how it came together and hire the pieces you see.
        </p>
      </div>
      <WorkGrid work={WORK} dark={false} />
    </section>
    {/* Every job as a plain link, grouped by type, so each one is a click from here. */}
    <section className="wrap stack" style={{ paddingBottom: 56, ["--gap" as string]: "20px" }}>
      <h2 className="h h--m">
        Every job <span className="acc">by type</span>
      </h2>
      <div className="grid" style={{ ["--min" as string]: "240px", gap: 28 }}>
        {(Object.keys(JOB_TYPE_SEO) as JobType[]).map((t) => {
          const jobs = WORK.filter((w) => w.type === t);
          if (!jobs.length) return null;
          return (
            <nav key={t} className="stack small" style={{ ["--gap" as string]: "4px" }} aria-label={JOB_TYPE_SEO[t].label}>
              <Link href={JOB_TYPE_SEO[t].href} style={{ fontWeight: 600, marginBottom: 4 }}>{JOB_TYPE_SEO[t].label} →</Link>
              {jobs.map((w) => (
                <Link key={w.slug} href={`/work/${w.slug}`} className="muted">{w.title.replace(/:.*$/, "")}</Link>
              ))}
            </nav>
          );
        })}
      </div>
    </section>
    <div className="wrap" style={{ paddingBottom: 72 }}>
      <InstagramFeed />
    </div>
    </>
  );
}
