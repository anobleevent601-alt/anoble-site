import type { Metadata } from "next";
import { InstagramFeed } from "@/components/InstagramFeed";
import { WorkGrid } from "@/components/WorkGrid";
import { WORK } from "@/data/work";

export const metadata: Metadata = {
  title: "Our Work: Brisbane Events, Activations and Exhibitions",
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
    <div className="wrap" style={{ paddingBottom: 72 }}>
      <InstagramFeed />
    </div>
    </>
  );
}
