"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SignOutButton from "@/components/SignOutButton";

// The original regulatory assessment menu (as on gtcop.net).
// It only shows inside the Assessment section, under the main header,
// and it is the only place on the public site with a Sign in button.
const links = [
  { href: "/assessment", label: "Home" },
  { href: "/assessment/countries", label: "Countries" },
  { href: "/maturity", label: "Maturity" },
  { href: "/assessment/study-materials", label: "Study materials" },
  { href: "/assessment/about", label: "About" },
];

// Pages that belong to the Assessment section.
// (The main site's /countries and /study-materials are separate pages with their own look.)
const SECTION = ["/assessment", "/maturity"];

export default function AssessmentNav({ signedIn }) {
  const pathname = usePathname();
  const inSection = SECTION.some((p) => pathname === p || pathname.startsWith(p + "/"));
  if (!inSection) return null;

  // "Home" is only active on /assessment itself; the others also on their sub-pages
  const isActive = (href) =>
    href === "/assessment" ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  return (
    <div className="assessment-bar">
      <div className="container assessment-bar-inner">
        <nav className="assessment-nav" aria-label="Assessment menu">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={isActive(link.href) ? "is-active" : undefined}
              aria-current={isActive(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Sign in lives here only, as on gtcop.net. Signed in: Dashboard + Sign out */}
        {signedIn ? (
          <div className="assessment-actions">
            <Link href="/admin" className="btn btn-primary">Dashboard</Link>
            <SignOutButton />
          </div>
        ) : (
          <Link href="/sign-in" className="btn btn-primary">Sign in</Link>
        )}
      </div>
    </div>
  );
}