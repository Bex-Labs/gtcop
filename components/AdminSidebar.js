"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import SignOutButton from "@/components/SignOutButton";

// { group: "…" } lines are headings in the menu; the others are links.
const ADMIN_ITEMS = [
  { href: "/admin", label: "Dashboard" },

  { group: "Website" },
  { href: "/admin/pages", label: "Pages" },
  { href: "/admin/lists", label: "Lists" },
  { href: "/admin/settings", label: "Site settings" },
  { href: "/admin/news", label: "Resources" },
  { href: "/admin/communities", label: "Country communities" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/feedback", label: "Feedback" },

  { group: "Regulatory mapping" },
  { href: "/admin/documents", label: "Documents" },
  { href: "/admin/documents/new", label: "Upload document" },
  { href: "/admin/review", label: "Pending review" },
  { href: "/admin/countries", label: "Countries" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/rankings", label: "Maturity results" },
  { href: "/admin/study-materials", label: "Study materials" },
  { href: "/admin/content", label: "Site content" },

  { group: "Manage" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/activity", label: "Activity log" },
];

export default function AdminSidebar({ name, role = "Admin", title = "GTCOP Admin", items = ADMIN_ITEMS }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false); // phone menu open?
  const close = () => setOpen(false);
  const links = items.filter((i) => i.href); // the links only, without the headings
  const home = links[0].href;

  // Highlight the closest match (so "Upload document" doesn't also light up "Documents")
  const activeHref = links
    .map((i) => i.href)
    .filter((h) => (h === home ? pathname === home : pathname === h || pathname.startsWith(h + "/")))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <aside className="admin-sidebar">
      <div className="sidebar-top">
        <div className="sidebar-top-row">
          <Link href={home} className="sidebar-brand" onClick={close}>
            {title}
          </Link>

          {/* Only shows on phones and tablets */}
          <button
            className="menu-toggle sidebar-toggle"
            aria-expanded={open}
            aria-controls="admin-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            <span aria-hidden="true">{open ? "✕" : "☰"}</span>
          </button>
        </div>
        <Link href="/" className="sidebar-public">View public site</Link>
      </div>

      <div id="admin-menu" className={`sidebar-menu ${open ? "is-open" : ""}`}>
        <nav aria-label="Menu">
          <ul>
            {items.map((item) =>
              item.group ? (
                <li key={`group-${item.group}`} className="sidebar-group">
                  {item.group}
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={item.href === activeHref ? "is-active" : undefined}
                    aria-current={item.href === activeHref ? "page" : undefined}
                    onClick={close}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            )}
          </ul>
        </nav>

        <div className="sidebar-user">
          <p className="sidebar-name">{name}</p>
          <p className="sidebar-role">{role}</p>
          <SignOutButton />
        </div>
      </div>
    </aside>
  );
}