"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

// "Switch country": buttons for up to 8 countries, a dropdown list when there are more
export default function CountrySwitcher({ countries, current }) {
  const router = useRouter();

  if (countries.length > 8) {
    return (
      <div className="cc-switch">
        <label htmlFor="cc-switch-select">Switch country:</label>
        <select id="cc-switch-select" value={current} onChange={(e) => router.push(`/communities/${e.target.value}`)}>
          {countries.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
      </div>
    );
  }

  return (
    <nav className="cc-switch" aria-label="Switch country">
      <span>Switch country:</span>
      {countries.map((c) => (
        <Link key={c.slug} href={`/communities/${c.slug}`}
          className={c.slug === current ? "is-current" : undefined}
          aria-current={c.slug === current ? "page" : undefined}>
          {c.name}
        </Link>
      ))}
    </nav>
  );
}