import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { MEETING, PREPARING, statusClass, statusText } from "@/lib/communities";

export const metadata = {
  title: "Country communities | GTCOP",
  description:
    "National telehealth communities of practice bring ministries, professional bodies, academia and implementers together around priorities each country defines for itself.",
};

const BLUEPRINT = [
  { title: "Engage and anchor", text: "Involve government and national institutions from the start." },
  { title: "Map the landscape", text: "Identify actors, gaps and overlap." },
  { title: "Define a shared purpose", text: "Align around common goals and country priorities." },
  { title: "Co-design a plan", text: "Agree a vision and workplan institutions can own." },
  { title: "Launch and operationalize", text: "Run it through a locally anchored secretariat." },
];

export default async function CommunitiesPage({ searchParams }) {
  const { q = "", status = "" } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("country_communities")
    .select("slug, name, status, since_year, summary, focus")
    .eq("is_published", true)
    .order("sort_order")
    .order("name");
  const all = data ?? [];

  // Figures for the header, counted from the data
  const meeting = all.filter((c) => MEETING.includes(c.status)).length;
  const preparing = all.filter((c) => PREPARING.includes(c.status)).length;

  // Status buttons: only statuses that are in use
  const statuses = [...new Set(all.map((c) => c.status))];
  const term = q.trim().toLowerCase();
  const list = all.filter((c) => (!status || c.status === status) && (!term || c.name.toLowerCase().includes(term)));
  const href = (s) => {
    const p = new URLSearchParams(Object.entries({ q, status: s }).filter(([, v]) => v)).toString();
    return p ? `/communities?${p}` : "/communities";
  };

  return (
    <main>
      {/* CC-01 Header */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb"><Link href="/">Home</Link> / Country communities</p>
          <p className="gt-eyebrow-light">Country communities</p>
          <h1>Country-led telehealth communities</h1>
          <p className="gt-pagehead-intro">
            National communities of practice bring ministries, professional bodies, academia and implementers together,
            meeting regularly around priorities each country defines for itself. And we are expanding.
          </p>
          <div className="gt-head-figures">
            <p><strong>{meeting}</strong> {meeting === 1 ? "community" : "communities"} meeting regularly</p>
            {preparing > 0 && <p><strong>{preparing}</strong> on the way</p>}
            <p><strong>{all.length}</strong> {all.length === 1 ? "country" : "countries"}</p>
          </div>
        </div>
      </section>

      <div className="container">
        {/* CC-02 Search and status */}
        <form className="rs-filter cc-filter" role="search">
          {status && <input type="hidden" name="status" value={status} />}
          <div className="rs-filter-search">
            <label htmlFor="q">Search countries</label>
            <input id="q" name="q" type="search" defaultValue={q} placeholder="e.g. Malawi" />
          </div>
          <div className="rs-filter-actions">
            <button className="btn btn-primary">Search</button>
            {(q || status) && <Link href="/communities">Clear</Link>}
          </div>
          {statuses.length > 1 && (
            <nav className="rs-types" aria-label="Status">
              <Link href={href("")} className={!status ? "is-current" : undefined}>All</Link>
              {statuses.map((s) => (
                <Link key={s} href={href(s)} className={status === s ? "is-current" : undefined}>{s}</Link>
              ))}
            </nav>
          )}
        </form>

        {/* CC-03 One card per country */}
        {list.length === 0 ? (
          <p className="rs-empty cc-gap">No countries match. <Link href="/communities">Show all countries</Link>.</p>
        ) : (
          <div className="cc-cards">
            {list.map((c) => (
              <Link key={c.slug} href={`/communities/${c.slug}`} className={`cc-card cc-card-${c.status.toLowerCase().replace(/\s+/g, "-")}`}>
                <span className="cc-card-head">
                  <strong>{c.name}</strong>
                  <span className={statusClass(c.status)}>{statusText(c)}</span>
                </span>
                {c.summary && <span className="cc-card-text">{c.summary}</span>}
                <span className="cc-card-foot">
                  <span>{c.focus ? `Focus: ${c.focus}` : ""}</span>
                  <strong>View community →</strong>
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* CC-04 Blueprint */}
      <section className="gt-partners">
        <div className="container gt-section">
          <p className="eyebrow">Blueprint</p>
          <h2>Building a national telehealth community</h2>
          <p className="gt-intro gt-intro-gap">
            A sequence that emerged across Malawi, Tanzania and Mali, and a replicable starting point for governments and partners.
          </p>
          <ol className="cc-steps">
            {BLUEPRINT.map((s) => (
              <li key={s.title}>
                <strong>{s.title}</strong>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CC-05 Start a community */}
      <section className="container gt-section">
        <div className="cc-cta">
          <div>
            <p className="gt-eyebrow-light">Your country next?</p>
            <h2>Start a telehealth community in your country</h2>
            <p>Tell us about your country and organisation; the GTCOP team will get in touch.</p>
          </div>
          <Link href="/contact#join" className="btn gt-btn-white">Get in touch</Link>
        </div>
      </section>
    </main>
  );
}