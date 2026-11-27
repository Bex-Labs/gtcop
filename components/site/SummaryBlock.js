import Link from "next/link";

// A homepage summary of one section: text and link on the left, anything on the right (children)
export default function SummaryBlock({ id, eyebrow, title, text, href, linkText, tone = "light", children }) {
  return (
    <section id={id} className={`gt-summary gt-tone-${tone}`}>
      <div className="container gt-summary-inner">
        <div className="gt-summary-text">
          <p className="eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
          <p className="gt-intro">{text}</p>
          <Link href={href} className="gt-more">
            {linkText} <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="gt-summary-side">{children}</div>
      </div>
    </section>
  );
}