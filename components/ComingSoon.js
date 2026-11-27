import Link from "next/link";

// A simple placeholder for sections of the new site that are still being built.
export default function ComingSoon({ eyebrow, title, text }) {
  return (
    <section className="container" style={{ padding: "64px 16px 96px", maxWidth: 820 }}>
      <p className="eyebrow">{eyebrow}</p>
      <h1 style={{ fontSize: 40, margin: "0 0 12px" }}>{title}</h1>
      <p className="muted" style={{ fontSize: 18, margin: "0 0 28px" }}>{text}</p>
      <p style={{ margin: "0 0 28px" }}>
        <strong>This page is coming soon.</strong> We are building the new GTCOP website.
      </p>
      <Link href="/" className="btn btn-primary">Back to the homepage</Link>
    </section>
  );
}