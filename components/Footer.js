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
    title: "Assessment",
    links: [
      { href: "/assessment", label: "Overview" },
      { href: "/maturity", label: "Full regulatory assessment" },
      { href: "/maturity#compare", label: "Compare countries" },
      { href: "/countries", label: "Countries" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/library", label: "Policy library" },
      { href: "/study-materials", label: "Toolkits" },
      { href: "/news", label: "News & blog" },
    ],
  },
  {
    title: "Community",
    links: [
      { href: "/events", label: "Events" },
      { href: "/events?show=webinars", label: "Webinars" },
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
        <Link href="/sign-in">Staff and contributor sign-in</Link>
      </div>
    </footer>
  );
}