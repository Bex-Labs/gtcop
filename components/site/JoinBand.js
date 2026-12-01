import Link from "next/link";

// Cream "Become part of GTCOP" band, used at the bottom of the homepage and the About page.

const TAKE_PART = [
  { title: "Country teams", text: "Understand progress and build a national community." },
  { title: "Practitioners", text: "Share what works and learn from peers." },
  { title: "Partners and funders", text: "Build connections and support country work." },
];

export default function JoinBand() {
  return (
    <section className="gt-join">
      <div className="container gt-join-inner">
        <div className="gt-join-head">
          <div className="gt-join-title">
            <p className="eyebrow">Become part of GTCOP</p>
            <h2>Bring your experience to the conversation</h2>
          </div>
          <div className="gt-actions">
            <Link href="/contact#join" className="btn gt-btn-white">Join GTCOP</Link>
            <Link href="/contact" className="btn gt-btn-white">Contact the team</Link>
          </div>
        </div>
        <div className="gt-take-part">
          {TAKE_PART.map((t) => (
            <div key={t.title}>
              <strong>{t.title}</strong>
              <p>{t.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}