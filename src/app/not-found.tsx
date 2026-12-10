import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap stack" style={{ padding: "80px var(--gutter)" }}>
      <h1 className="title">Not <span style={{ color: "var(--red)" }}>here.</span></h1>
      <p className="lead">That page has moved or never existed. Try the hire shop or our work.</p>
      <div className="row">
        <Link href="/hire" className="btn btn--red">Hire shop</Link>
        <Link href="/work" className="btn btn--line">Our work</Link>
      </div>
    </section>
  );
}
