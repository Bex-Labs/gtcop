import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SECTIONS } from "@/lib/study";

export const metadata = {
  title: "Library | GTCOP",
  description:
    "Telehealth policies, guidelines, laws and strategies from African countries, plus the toolkits behind the GTCOP assessment.",
};

export default async function LibraryPage() {
  const supabase = await createClient();

  const [{ data: categories }, { data: docs }, { data: study }] = await Promise.all([
    supabase.from("categories").select("id, name").order("sort_order"),
    // Only published documents from visible countries
    supabase
      .from("documents")
      .select("id, title, year, category_id, updated_at, countries!inner(name, is_visible), categories(name)")
      .eq("status", "published")
      .eq("countries.is_visible", true)
      .order("updated_at", { ascending: false }),
    supabase
      .from("study_materials")
      .select("id, section, title, summary, country_id, countries(name)")
      .eq("status", "published")
      .order("title"),
  ]);

  const allDocs = docs ?? [];
  const countryCount = new Set(allDocs.map((d) => d.countries?.name)).size;
  const latest = allDocs.slice(0, 6);
  const perCategory = (categories ?? [])
    .map((c) => ({ ...c, count: allDocs.filter((d) => d.category_id === c.id).length }))
    .filter((c) => c.count > 0);

  // Hide study materials tagged with a hidden country
  const toolkits = (study ?? []).filter((i) => !i.country_id || i.countries);

  return (
    <main>
      {/* L-01 Page header with search */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb"><Link href="/">Home</Link> / Library</p>
          <p className="gt-eyebrow-light">Library</p>
          <h1>Policies, guidelines and laws in one place</h1>
          <p className="gt-pagehead-intro">
            {allDocs.length} documents from {countryCount} countries, gathered for the assessment, plus the toolkits
            behind it.
          </p>
          {/* Searches go to the search page, which has the country, category and year filters */}
          <form action="/search" role="search" className="gt-libsearch">
            <label htmlFor="lib-q" className="visually-hidden">Search the library</label>
            <input id="lib-q" name="q" type="search" placeholder="Search by title, description or country" />
            <button className="btn gt-btn-white">Search</button>
          </form>
        </div>
      </section>

      {/* L-02 Browse by category */}
      <section className="container gt-section">
        <div className="gt-row-head">
          <div>
            <p className="eyebrow">Browse</p>
            <h2>By type of document</h2>
          </div>
          <Link href="/countries" className="gt-row-link">Browse by country →</Link>
        </div>
        <ul className="gt-cats">
          {perCategory.map((c) => (
            <li key={c.id}>
              <Link href={`/search?category=${c.id}`}>
                <strong>{c.name}</strong>
                <span>{c.count} {c.count === 1 ? "document" : "documents"}</span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Recently added or updated */}
        {latest.length > 0 && (
          <>
            <h3 className="gt-lib-subhead">Recently added</h3>
            <ul className="card doc-list">
              {latest.map((d) => (
                <li key={d.id}>
                  <Link href={`/documents/${d.id}`} className="doc-title">{d.title}</Link>
                  <span className="muted small">
                    {[d.countries?.name, d.categories?.name, d.year ?? "No date"].filter(Boolean).join(" · ")}
                  </span>
                </li>
              ))}
            </ul>
            <p className="gt-page-foot"><Link href="/search">See all documents →</Link></p>
          </>
        )}
      </section>

      {/* L-03 Toolkits (the study materials) */}
      <section id="toolkits" className="gt-partners">
        <div className="container gt-section">
          <div className="gt-row-head">
            <div>
              <p className="eyebrow">Toolkits</p>
              <h2>Use the framework yourself</h2>
            </div>
            <Link href="/study-materials" className="gt-row-link">All toolkits →</Link>
          </div>
          <div className="gt-toolkits">
            {SECTIONS.map((s) => {
              const rows = toolkits.filter((i) => i.section === s.key);
              return (
                <div key={s.key} className="card gt-toolkit">
                  <h3>{s.label}</h3>
                  <p className="gt-toolkit-desc">{s.description}</p>
                  {rows.length === 0 ? (
                    <p className="muted">Coming soon</p>
                  ) : (
                    <ul>
                      {rows.slice(0, 3).map((r) => (
                        <li key={r.id}>
                          <Link href={`/study-materials/${r.id}`}>{r.title}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  {rows.length > 3 && (
                    <Link href={`/study-materials#${s.key}`} className="gt-toolkit-more">
                      + {rows.length - 3} more
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}