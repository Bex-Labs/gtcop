import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import LevelPill from "@/components/LevelPill";
import { ROUND1_ASSESSED, ROUND1_SHARED } from "@/lib/coverage";

export const metadata = {
  title: "Countries | GTCOP",
  description: "Every country in the GTCOP assessment, with its maturity result and published telehealth policy documents.",
};

const AU_MEMBER_STATES = 55;

export default async function CountriesPage({ searchParams }) {
  const { q = "", sort = "name" } = await searchParams;
  const supabase = await createClient();

  const [{ data: countries }, { data: docs }, { data: levels }, { data: assessments }] = await Promise.all([
    supabase.from("countries").select("id, name, iso_code, region").eq("is_visible", true),
    supabase.from("documents").select("country_id").eq("status", "published"),
    supabase.from("maturity_levels").select("level, name"),
    supabase
      .from("assessments")
      .select("country_id, overall_level")
      .eq("status", "published")
      .order("round_label", { ascending: false }),
  ]);

  const counts = {};
  (docs ?? []).forEach((d) => (counts[d.country_id] = (counts[d.country_id] || 0) + 1));

  // Latest published overall level for each country
  const levelName = Object.fromEntries((levels ?? []).map((l) => [l.level, l.name]));
  const overall = {};
  (assessments ?? []).forEach((a) => {
    if (!(a.country_id in overall)) overall[a.country_id] = a.overall_level;
  });

  // What to show when a country has no published level yet
  const statusOf = (iso) => {
    const code = iso.toUpperCase();
    if (ROUND1_SHARED.includes(code)) return "Assessment under way";
    if (ROUND1_ASSESSED.includes(code)) return "Results coming soon";
    return "Not assessed yet";
  };

  // Figures for the header
  const assessedCount = ROUND1_ASSESSED.length;
  const ongoingCount = ROUND1_SHARED.length;
  const notYetCount = AU_MEMBER_STATES - assessedCount - ongoingCount;

  let list = (countries ?? []).filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  list.sort((a, b) =>
    sort === "documents" ? (counts[b.id] || 0) - (counts[a.id] || 0) : a.name.localeCompare(b.name)
  );

  return (
    <main>
      {/* CT-01 Page header */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb"><Link href="/">Home</Link> / Countries</p>
          <p className="gt-eyebrow-light">Country profiles</p>
          <h1>Countries</h1>
          <p className="gt-pagehead-intro">
            Every country in the GTCOP assessment has its own page, with its maturity result and its published
            telehealth policy documents.
          </p>
          <div className="gt-head-figures">
            <p><strong>{assessedCount}</strong> assessed</p>
            <p><strong>{ongoingCount}</strong> assessment under way</p>
            <p><strong>{notYetCount}</strong> not assessed yet</p>
          </div>
        </div>
      </section>

      <div className="container page">
        <form className="filter-bar" role="search">
          <label htmlFor="q" className="visually-hidden">Search by country name</label>
          <input id="q" name="q" type="search" defaultValue={q} placeholder="Search by country name" />
          <label htmlFor="sort" className="visually-hidden">Sort by</label>
          <select id="sort" name="sort" defaultValue={sort}>
            <option value="name">Sort: Name (A–Z)</option>
            <option value="documents">Sort: Most documents</option>
          </select>
          <button className="btn btn-primary">Apply</button>
        </form>

        {list.length === 0 ? (
          <p className="muted">No countries match your search.</p>
        ) : (
          <div className="country-grid">
            {list.map((c) => (
              <Link key={c.id} href={`/countries/${c.iso_code.toLowerCase()}`} className="card country-card">
                <span className="iso-badge" aria-hidden="true">{c.iso_code}</span>
                <span>
                  <span className="country-name">{c.name}</span>
                  <span className="muted small">{c.region}</span>
                </span>
                <span className="country-count">
                  {counts[c.id] || 0} {counts[c.id] === 1 ? "document" : "documents"}
                </span>
                <span className="country-level">
                  {overall[c.id] ? (
                    <LevelPill level={overall[c.id]} name={levelName[overall[c.id]]} />
                  ) : (
                    statusOf(c.iso_code)
                  )}
                </span>
              </Link>
            ))}
          </div>
        )}

        <p className="gt-page-foot">
          Want to see how countries compare? <Link href="/maturity">View the full regulatory assessment →</Link>
        </p>
      </div>
    </main>
  );
}