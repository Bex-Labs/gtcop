"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import SignOutButton from "@/components/SignOutButton";

// Resources is a small dropdown; everything else is a plain link
const RESOURCES = [
  { href: "/library", label: "Policy library", note: "Documents, policies, guidelines and laws" },
  { href: "/study-materials", label: "Toolkits", note: "Matrix, metrics and recommendations" },
  { href: "/news", label: "News & blog", note: "Updates and articles" },
];
// Pages that count as "inside Resources" for the underline
const RESOURCE_PATHS = ["/library", "/search", "/documents", "/study-materials", "/news"];

const links = [
  { href: "/about", label: "About" },
  { href: "/assessment", label: "Assessment" },
  { href: "/countries", label: "Countries" },
  { label: "Resources", children: RESOURCES },
  { href: "/events", label: "Events & Webinars" },
  { href: "/community", label: "Community" },
  { href: "/contact", label: "Contact" },
];

export default function Header({ signedIn }) {
  const [open, setOpen] = useState(false); // is the mobile menu open?
  const [ddOpen, setDdOpen] = useState(false); // is the Resources dropdown open?
  const ddRef = useRef(null);
  const pathname = usePathname();
  const close = () => {
    setOpen(false);
    setDdOpen(false);
  };

  // Active on the page itself and on its sub-pages (e.g. /countries/ng)
  const isActive = (href) => pathname === href || pathname.startsWith(href + "/");
  const resourcesActive = RESOURCE_PATHS.some(isActive);

  // Close the dropdown when clicking elsewhere or pressing Escape
  useEffect(() => {
    if (!ddOpen) return;
    const onClick = (e) => ddRef.current && !ddRef.current.contains(e.target) && setDdOpen(false);
    const onKey = (e) => e.key === "Escape" && setDdOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [ddOpen]);

  return (
    <>
      {/* Top utility bar (scrolls away; the header below stays at the top) */}
      <div className="gt-utility">
        <div className="container gt-utility-inner">
          <span className="gt-utility-name">Global Telehealth Community of Practice</span>
          <span className="gt-utility-tagline">Strengthening telehealth ecosystems through collaboration</span>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand" onClick={close}>
            <Image
              src="/gtcop-logo-white.svg"
              alt="GTCOP, Global Telehealth Community of Practice"
              width={184}
              height={80}
              className="brand-logo"
              style={{ width: "auto" }}
              unoptimized
              priority
            />
          </Link>

          <button
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="main-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            <span aria-hidden="true">{open ? "✕" : "☰"}</span>
          </button>

          <div id="main-menu" className={`nav-wrap ${open ? "is-open" : ""}`}>
            <nav className="main-nav" aria-label="Main navigation">
              {links.map((link) =>
                link.children ? (
                  <div key={link.label} className={`nav-dd ${ddOpen ? "is-open" : ""}`} ref={ddRef}>
                    <button
                      type="button"
                      className={`nav-dd-btn ${resourcesActive ? "is-active" : ""}`}
                      aria-expanded={ddOpen}
                      aria-controls="resources-menu"
                      onClick={() => setDdOpen(!ddOpen)}
                    >
                      {link.label} <span aria-hidden="true">▾</span>
                    </button>
                    <ul id="resources-menu" className="nav-dd-menu">
                      {link.children.map((c) => (
                        <li key={c.href}>
                          <Link
                            href={c.href}
                            onClick={close}
                            className={isActive(c.href) ? "is-current" : undefined}
                            aria-current={isActive(c.href) ? "page" : undefined}
                          >
                            <strong>{c.label}</strong>
                            <span>{c.note}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={close}
                    className={isActive(link.href) ? "is-active" : undefined}
                    aria-current={isActive(link.href) ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                )
              )}
            </nav>

            {/* Signed in: Dashboard + Sign out. Visitors: Sign in + Join GTCOP */}
            <div className="header-actions">
              {signedIn ? (
                <>
                  <Link href="/admin" className="btn btn-primary" onClick={close}>
                    Dashboard
                  </Link>
                  <SignOutButton />
                </>
              ) : (
                <>
                  <Link href="/sign-in" className="btn btn-outline" onClick={close}>
                    Sign in
                  </Link>
                  <Link href="/contact#join" className="btn btn-gold" onClick={close}>
                    Join GTCOP
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}