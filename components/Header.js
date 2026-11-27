"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { usePathname } from "next/navigation";
import SignOutButton from "@/components/SignOutButton";

// The main menu, in the order set by the GTCOP website brief
const links = [
  { href: "/about", label: "About" },
  { href: "/assessment", label: "Assessment" },
  { href: "/countries", label: "Countries" },
  { href: "/library", label: "Library" },
  { href: "/community", label: "Community" },
  { href: "/news", label: "News & Events" },
  { href: "/contact", label: "Contact" },
];

export default function Header({ signedIn }) {
  const [open, setOpen] = useState(false); // is the mobile menu open?
  const close = () => setOpen(false);
  const pathname = usePathname();

  // A menu item is "current" on its own page and its sub-pages (e.g. /countries/ng)
  const isActive = (href) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="site-header">
      <div className="container header-inner">
        {/* The logo is the link to the homepage */}
        <Link href="/" className="brand" onClick={close} aria-label="GTCOP home">
          <Image
            src="/gtcop-logo-white.svg"
            alt="GTCOP, Global Telehealth Community of Practice"
            width={184}
            height={80}
            className="brand-logo"
            unoptimized
            priority
            style={{ width: "auto" }}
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
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={close}
                className={isActive(link.href) ? "is-active" : undefined}
                aria-current={isActive(link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Signed in: Dashboard + Sign out. Visitors: Sign in + Join GTCOP */}
          {signedIn ? (
            <div className="header-actions">
              <Link href="/admin" className="btn btn-primary" onClick={close}>
                Dashboard
              </Link>
              <SignOutButton />
            </div>
          ) : (
            <div className="header-actions">
              <Link href="/sign-in" className="btn btn-outline" onClick={close}>
                Sign in
              </Link>
              <Link href="/contact#join" className="btn btn-gold" onClick={close}>
                Join GTCOP
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}