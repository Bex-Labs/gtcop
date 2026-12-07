import Link from "next/link";
import Image from "next/image";

// Footer sitemap: every section of the site, so nothing is hard to find (F-03)
const columns = [
  {
    title: "About",
    links: [
      { href: "/about", label: "Our story" },
      { href: "/about#serve", label: "Who we serve" },
      { href: "/about#partners", label: "Partners" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Country communities",
    links: [
      { href: "/communities", label: "All country communities" },
      { href: "/contact#join", label: "Start one in your country" },
    ],
  },
  {
    title: "Regulatory mapping",
    links: [
      { href: "/assessment", label: "Overview" },
      { href: "/assessment/countries", label: "Countries" },
      { href: "/maturity", label: "Maturity results" },
      { href: "/maturity#compare", label: "Compare countries" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/resources?show=publications", label: "Reports & publications" },
      { href: "/resources?show=webinars", label: "Webinars" },
      { href: "/resources?show=events", label: "Events" },
      { href: "/resources?show=posts", label: "Blog & news" },
    ],
  },
  {
    title: "Get involved",
    links: [
      { href: "/community#groups", label: "Working groups" },
      { href: "/community#contributors", label: "Contributors" },
      { href: "/contact#join", label: "Join GTCOP" },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container site-footer-top">
        <div className="site-footer-brand">
          <Link href="/" aria-label="GTCOP home">
            <Image
              src="/gtcop-logo-white.svg"
              alt="GTCOP, Global Telehealth Community of Practice"
              width={128}
              height={56}
              unoptimized
              style={{ height: 56, width: "auto" }}
            />
          </Link>
          <p>Assess. Share. Convene. Better telehealth policy, built together.</p>
        </div>

        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title} className="site-footer-col">
            <p className="site-footer-heading">{col.title}</p>
            {col.links.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>

      <div className="container site-footer-bottom">
        <span>© {year} Global Telehealth Community of Practice</span>
      </div>
    </footer>
  );
}