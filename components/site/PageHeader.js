import Link from "next/link";

// Teal band at the top of inner pages: breadcrumb, eyebrow, title, intro, plus optional extras (search, tabs, buttons)
export default function PageHeader({ crumb, eyebrow, title, intro, children }) {
  return (
    <section className="gt-pagehead">
      <div className="container gt-pagehead-inner">
        {crumb && (
          <p className="gt-crumb">
            <Link href="/">Home</Link> / {crumb}
          </p>
        )}
        {eyebrow && <p className="gt-eyebrow-light">{eyebrow}</p>}
        <h1>{title}</h1>
        {intro && <p className="gt-pagehead-intro">{intro}</p>}
        {children}
      </div>
    </section>
  );
}