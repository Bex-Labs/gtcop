import Link from "next/link";

// Teal panel inviting the visitor to act, with up to two buttons
// actions: [{ href, label, style: "light" | "gold" | "outline" }]
export default function CtaBand({ eyebrow, title, text, actions = [] }) {
  return (
    <section className="container gt-cta-wrap">
      <div className="gt-cta">
        <div className="gt-cta-text">
          {eyebrow && <p className="gt-eyebrow-light">{eyebrow}</p>}
          <h2>{title}</h2>
          {text && <p>{text}</p>}
        </div>
        <div className="gt-cta-actions">
          {actions.map((a) => (
            <Link key={a.href} href={a.href} className={`btn gt-btn-${a.style || "light"}`}>
              {a.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}