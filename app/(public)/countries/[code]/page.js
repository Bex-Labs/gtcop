import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CopyLinkButton from "@/components/CopyLinkButton";
import CountryMaturity from "@/components/CountryMaturity";
import CountryRecommendations from "@/components/CountryRecommendations";

// Page title, e.g. "Kenya | GTCOP" (also used in link previews, C-06)
export async function generateMetadata({ params }) {
  const { code } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("countries").select("name").eq("iso_code", code.toUpperCase()).eq("is_visible", true).single();
  return {
    title: data ? `${data.name} | GTCOP` : "Country not found",
    description: data ? `Telehealth policy documents and maturity profile for ${data.name}.` : undefined,
  };
}

function formatSize(bytes) {
  if (!bytes) return "";
  return bytes > 1024 * 1024 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export default async function CountryProfilePage({ params, searchParams }) {
  const { code } = await params;
  const { category = "all" } = await searchParams;
  const supabase = await createClient();

  const { data: country } = await supabase
    .from("countries")
    .select("id, name, iso_code, region, summary")
    .eq("iso_code", code.toUpperCase())
    .eq("is_visible", true)
    .single();

  if (!country) notFound(); // hidden or unknown country (C-03)

  const [{ data: categories }, { data: docs }] = await Promise.all([
    supabase.from("categories").select("id, name").order("sort_order"),
    supabase
      .from("documents")
      .select("id, title, year, file_type, file_size, issuing_body, category_id, updated_at")
      .eq("country_id", country.id)
      .eq("status", "published")
      .order("year", { ascending: false, nullsFirst: false }),
  ]);

  const allDocs = docs ?? [];
  const cats = categories ?? [];
  const lastUpdated = allDocs.length
    ? new Date(Math.max(...allDocs.map((d) => new Date(d.updated_at)))).toLocaleDateString("en-GB", {
        day: "numeric", month: "short", year: "numeric",
      })
    : "—";

  const shownCats = category === "all" ? cats : cats.filter((c) => String(c.id) === category);

  return (
    <main>
      {/* CT-02 Country header in the new site style */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner gt-country-head">
          <div className="gt-country-head-text">
            <p className="gt-crumb">
              <Link href="/">Home</Link> / <Link href="/countries">Countries</Link> / {country.name}
            </p>
            {country.region && <p className="gt-eyebrow-light">{country.region}</p>}
            <h1>{country.name}</h1>
            {country.summary && <p className="gt-pagehead-intro">{country.summary}</p>}
            <p className="gt-pagehead-updated">
              <strong>{allDocs.length}</strong> {allDocs.length === 1 ? "document" : "documents"} · Last updated {lastUpdated}
            </p>
            <div className="gt-head-links">
              <a href="#documents">Documents ↓</a>
              <Link href={`/maturity?c=${country.iso_code.toLowerCase()}#compare`}>
                Compare {country.name} with other countries →
              </Link>
            </div>
          </div>
          <div className="gt-country-head-actions">
            <CopyLinkButton />
          </div>
        </div>
      </section>

      <div className="container page">
      {/* Maturity profile + earlier rounds */}
      <CountryMaturity countryId={country.id} countryCode={country.iso_code} />

      {/* Country-specific recommendations (E-03) */}
      <CountryRecommendations countryId={country.id} />

      {/* Documents grouped by category */}
      <section className="card section-card" id="documents">
        <p className="eyebrow">National repository</p>
        <h2>Documents</h2>

        <nav className="filter-tabs" aria-label="Filter by category">
          <Link href="?" className={category === "all" ? "active" : ""}>All ({allDocs.length})</Link>
          {cats.map((c) => {
            const n = allDocs.filter((d) => d.category_id === c.id).length;
            return (
              <Link key={c.id} href={`?category=${c.id}`} className={category === String(c.id) ? "active" : ""}>
                {c.name} ({n})
              </Link>
            );
          })}
        </nav>

        {shownCats.map((c) => {
          const inCat = allDocs.filter((d) => d.category_id === c.id);
          return (
            <div key={c.id} className="doc-group">
              <h3>{c.name} <span className="muted small">({inCat.length})</span></h3>
              {inCat.length === 0 ? (
                <p className="none-submitted">None submitted</p>
              ) : (
                <ul className="doc-list">
                  {inCat.map((d) => (
                    <li key={d.id}>
                      <Link href={`/documents/${d.id}`} className="doc-title">{d.title}</Link>
                      <span className="muted small">
                        {[d.year ?? "No date", d.file_type, formatSize(d.file_size), d.issuing_body].filter(Boolean).join(" · ")}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </section>
      </div>
    </main>
  );
}