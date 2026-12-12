"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// Builds the menu. "items" = the dropdown under each menu word.
// "also" = other pages that belong to that menu word (for the gold underline).
function buildLinks(countries) {
  return [
    {
      href: "/about",
      label: "About",
      items: [
        { href: "/about#story", label: "Who we are" },
        { href: "/about#how", label: "How GTCOP works" },
        { href: "/about#journey", label: "Our journey" },
        { href: "/about#serve", label: "Who we serve" },
        { href: "/about#partners", label: "Partners" },
      ],
    },
    {
      href: "/communities",
      label: "Country communities",
      // The countries come from the database, so new ones appear here automatically
      items: [
        { href: "/communities", label: "All country communities" },
        ...countries.map((c) => ({ href: `/communities/${c.slug}`, label: c.name, note: c.status })),
        { href: "/community#join", label: "Start a community in your country" },
      ],
    },
    {
      href: "/assessment",
      label: "Regulatory mapping",
      also: ["/maturity"],
      items: [
        { href: "/assessment", label: "Overview" },
        { href: "/assessment/countries", label: "Countries" },
        { href: "/maturity", label: "Maturity results" },
        { href: "/maturity#compare", label: "Compare countries" },
      ],
    },
    {
      href: "/resources",
      label: "Resources",
      items: [
        { href: "/resources?show=publications", label: "Reports & publications", note: "Impact reports, briefs and research" },
        { href: "/resources?show=webinars", label: "Webinars", note: "Reports and recordings" },
        { href: "/resources?show=events", label: "Events", note: "Coming up and past" },
        { href: "/resources?show=posts", label: "Blog & news", note: "Stories from the community" },
      ],
    },
    {
      href: "/community",
      label: "Get involved",
      items: [
        { href: "/community#groups", label: "Working groups" },
        { href: "/community#contributors", label: "Contributors" },
        { href: "/community#calls", label: "Community calls" },
        { href: "/community#join", label: "Join GTCOP" },
      ],
    },
    {
      href: "/contact",
      label: "Contact",
      items: [
        { href: "/contact#message", label: "Send a message" },
        { href: "/community#join", label: "Join GTCOP" },
      ],
    },
  ];
}

// A simple magnifying-glass icon (white, follows the text colour)
function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.6" />
      <line x1="15.5" y1="15.5" x2="21" y2="21" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export default function Header({ countries = [], utility = {} }) {
  const [open, setOpen] = useState(false);             // is the phone menu open?
  const [openMenu, setOpenMenu] = useState(null);      // which dropdown is open (by its href)
  const [searchOpen, setSearchOpen] = useState(false); // is the search bar open?
  const headerRef = useRef(null);
  const pathname = usePathname();
  const links = buildLinks(countries);

  const closeAll = () => {
    setOpen(false);
    setOpenMenu(null);
    setSearchOpen(false);
  };

  // Close everything when the page changes
  useEffect(() => {
    closeAll();
  }, [pathname]);

  // Close with the Esc key, or by clicking anywhere outside the header
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setSearchOpen(false);
      }
    };
    const onClick = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) setOpenMenu(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  // Active on the page itself and on its sub-pages (e.g. /resources/…)
  const under = (href) => pathname === href || pathname.startsWith(href + "/");
  const isActive = (link) => under(link.href) || (link.also ?? []).some(under);

  const toggleMenu = (href) => setOpenMenu(openMenu === href ? null : href);
  const toggleSearch = () => {
    setSearchOpen(!searchOpen);
    setOpenMenu(null);
    setOpen(false);
  };

  return (
    <>
      {/* Top utility bar (scrolls away; the header below stays at the top) */}
      <div className="gt-utility">
        <div className="container gt-utility-inner">
          {/* Words from Admin → Pages → Footer & header → Top bar */}
          <span className="gt-utility-name">{utility.left ?? "Global Telehealth Community of Practice"}</span>
          <span className="gt-utility-tagline">
            {utility.right ?? "Strengthening telehealth ecosystems through collaboration"}
          </span>
        </div>
      </div>

      <header className={`site-header ${searchOpen ? "is-searching" : ""}`} ref={headerRef}>
        <div className="container header-inner">
          <Link href="/" className="brand" onClick={closeAll}>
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

          {/* Phone only: search + menu buttons */}
          <div className="header-tools">
            <button
              type="button"
              className="search-toggle"
              aria-expanded={searchOpen}
              aria-controls="site-search"
              aria-label={searchOpen ? "Close search" : "Search the site"}
              onClick={toggleSearch}
            >
              {searchOpen ? <span aria-hidden="true">✕</span> : <SearchIcon />}
            </button>
            <button
              type="button"
              className="menu-toggle"
              aria-expanded={open}
              aria-controls="main-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen(!open)}
            >
              <span aria-hidden="true">{open ? "✕" : "☰"}</span>
            </button>
          </div>

          {/* The search box: when open it takes the place of the menu (like VillageReach) */}
          {searchOpen && (
            <form id="site-search" action="/find" className="header-search" role="search">
              <label htmlFor="site-search-q" className="visually-hidden">Search the GTCOP website</label>
              <input
                id="site-search-q"
                name="q"
                type="search"
                placeholder="Search…"
                autoFocus
                required
              />
              <button type="submit" className="header-search-go" aria-label="Search">
                <SearchIcon />
              </button>
              <button
                type="button"
                className="header-search-close"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
              >
                <span aria-hidden="true">✕</span>
              </button>
            </form>
          )}

          <div id="main-menu" className={`nav-wrap ${open ? "is-open" : ""}`}>
            <nav className="main-nav" aria-label="Main navigation">
              {links.map((link) => {
                const isOpen = openMenu === link.href;
                const wide = link.items.length > 5; // more than 5 items = two columns
                const dropId = `drop-${link.label.replace(/\W+/g, "-").toLowerCase()}`;
                return (
                  <div
                    key={link.href}
                    className={`nav-item ${isOpen ? "is-open" : ""}`}
                    onMouseLeave={() => isOpen && setOpenMenu(null)}
                  >
                    <div className="nav-item-row">
                      {/* Clicking the word still opens the page itself */}
                      <Link
                        href={link.href}
                        onClick={closeAll}
                        className={isActive(link) ? "is-active" : undefined}
                        aria-current={isActive(link) ? "page" : undefined}
                      >
                        {link.label}
                      </Link>
                      {/* The small ▾ opens the dropdown (works with click, tap and keyboard) */}
                      <button
                        type="button"
                        className="nav-caret"
                        aria-expanded={isOpen}
                        aria-controls={dropId}
                        aria-label={`${link.label} sections`}
                        onClick={() => toggleMenu(link.href)}
                      >
                        <span aria-hidden="true">▾</span>
                      </button>
                    </div>

                    <ul id={dropId} className={`nav-drop ${wide ? "nav-drop--wide" : ""}`}>
                      {link.items.map((item) => (
                        <li key={item.href + item.label}>
                          <Link href={item.href} onClick={closeAll}>
                            <span className="nav-drop-label">{item.label}</span>
                            {item.note && <span className="nav-drop-note">{item.note}</span>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </nav>

            {/* Search + Join GTCOP. Sign in, Dashboard and Sign out live in the Regulatory mapping menu. */}
            <div className="header-actions">
              <button
                type="button"
                className="search-toggle search-toggle--desk"
                aria-expanded={searchOpen}
                aria-controls="site-search"
                aria-label={searchOpen ? "Close search" : "Search the site"}
                onClick={toggleSearch}
              >
                <span>Search</span>
                <SearchIcon />
              </button>
              <Link href="/community#join" className="btn btn-gold" onClick={closeAll}>
                Join GTCOP
              </Link>
            </div>
          </div>
        </div>

      </header>
    </>
  );
}