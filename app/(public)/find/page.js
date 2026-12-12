import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { KIND_LABEL, dateOf, fmtDay } from "@/lib/resources";
import { statusText } from "@/lib/communities";

export const metadata = { title: "Search | GTCOP" };

// One search across the whole website (the 🔍 in the header comes here)
export default async function FindPage({ searchParams }) {
  const { q = "" } = await searchParams;
  const term = q.replace(/[%,()"\\]/g, " ").trim(); // remove characters that would break the search

  let resources = [];
  let communities = [];
  let documents = [];

  if (term) {
    const supabase = await createClient();
    const like = `%${term}%`;

    const [r, c, d] = await Promise.all([
      // 1. Resources: published publications, webinars, events and posts
      supabase
        .from("news_events")
        .select("id, title, kind, summary, event_date, published_at")
        .eq("status", "published")
        .or(`title.ilike.${like},summary.ilike.${like},body.ilike.${like}`)
        .order("event_date", { ascending: false, nullsFirst: false })
        .limit(30),
      // 2. Country communities that are published
      supabase
        .from("country_communities")
        .select("slug, name, status, since_year, summary")
        .eq("is_published", true)
        .or(`name.ilike.${like},summary.ilike.${like},description.ilike.${like},focus.ilike.${like}`)
        .order("sort_order")
        .limit(20),
      // 3. Regulatory mapping documents (published, from visible countries)
      supabase
        .from("documents")
        .select("id, title, year, countries!inner(name, is_visible), categories(name)")
        .eq("status", "published")
        .eq("countries.is_visible", true)
        .or(`title.ilike.${like},description.ilike.${like}`)
        .limit(30),
    ]);

    resources = r.data ?? [];
    communities = c.data ?? [];
    documents = d.data ?? [];
  }

  const total = resources.length + communities.length + documents.length;

  return (
    <main className="container page find-page">
      <p className="breadcrumbs"><Link href="/">Home</Link> / Search</p>
      <h1 className="display"><strong>Search</strong> the GTCOP website</h1>

      {/* A normal GET form: the words go into the address, so results can be shared */}
      <form className="filter-bar" role="search">
        <label htmlFor="find-q" className="visually-hidden">Search</label>
        <input
          id="find-q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search resources, country communities and documents"
          required
        />
        <button className="btn btn-primary">Search</button>
      </form>

      {!term ? (
        <p className="muted">Type a word above, for example <em>policy</em>, <em>Malawi</em> or <em>webinar</em>.</p>
      ) : (
        <>
          <p className="muted" role="status">
            {total} {total === 1 ? "result" : "results"} for &ldquo;{q}&rdquo;
          </p>

          {total > 0 && (
            <nav className="find-jump" aria-label="Jump to a group">
              <a href="#find-resources">Resources ({resources.length})</a>
              <a href="#find-communities">Country communities ({communities.length})</a>
              <a href="#find-documents">Regulatory mapping documents ({documents.length})</a>
            </nav>
          )}

          {total === 0 ? (
            <div className="card notice">
              <p><strong>Nothing found.</strong></p>
              <p className="muted">
                Try a different or shorter word, or browse{" "}
                <Link href="/resources">Resources</Link>,{" "}
                <Link href="/communities">Country communities</Link> or the{" "}
                <Link href="/assessment">Regulatory mapping</Link>.
              </p>
            </div>
          ) : (
            <>
              <section id="find-resources" className="find-group">
                <h2>Resources <span className="find-count">{resources.length}</span></h2>
                {resources.length === 0 ? (
                  <p className="muted">No resources match.</p>
                ) : (
                  <ul className="find-list">
                    {resources.map((item) => (
                      <li key={item.id}>
                        <span className="find-tag">{KIND_LABEL[item.kind] ?? item.kind}</span>
                        <Link href={`/resources/${item.id}`} className="find-title">{item.title}</Link>
                        {item.summary && <p className="find-snippet">{item.summary}</p>}
                        {dateOf(item) && <span className="muted small">{fmtDay(dateOf(item))}</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section id="find-communities" className="find-group">
                <h2>Country communities <span className="find-count">{communities.length}</span></h2>
                {communities.length === 0 ? (
                  <p className="muted">No country communities match.</p>
                ) : (
                  <ul className="find-list">
                    {communities.map((c) => (
                      <li key={c.slug}>
                        <span className="find-tag">Country community</span>
                        <Link href={`/communities/${c.slug}`} className="find-title">{c.name}</Link>
                        {c.summary && <p className="find-snippet">{c.summary}</p>}
                        <span className="muted small">{statusText(c)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section id="find-documents" className="find-group">
                <h2>Regulatory mapping documents <span className="find-count">{documents.length}</span></h2>
                {documents.length === 0 ? (
                  <p className="muted">No documents match.</p>
                ) : (
                  <>
                    <ul className="find-list">
                      {documents.map((d) => (
                        <li key={d.id}>
                          <span className="find-tag">{d.categories?.name ?? "Document"}</span>
                          <Link href={`/documents/${d.id}`} className="find-title">{d.title}</Link>
                          <span className="muted small">
                            {[d.countries?.name, d.year ?? "No date"].filter(Boolean).join(" · ")}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p>
                      <Link href={`/assessment/search?q=${encodeURIComponent(q)}`}>
                        Filter these by country, category and year →
                      </Link>
                    </p>
                  </>
                )}
              </section>
            </>
          )}
        </>
      )}
    </main>
  );
}