import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CountrySwitcher from "@/components/site/CountrySwitcher";
import { statusClass, statusText, parseMilestones } from "@/lib/communities";
import { KIND_LABEL, dateOf, fmtDay, pdfUrl, PUBLICATION_KINDS } from "@/lib/resources";

async function getCountry(slug) {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("country_communities").select("*").eq("slug", slug).eq("is_published", true).single();
  return data ? { c: data, supabase } : null;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const found = await getCountry(slug);
  return found
    ? { title: `${found.c.name} telehealth community | GTCOP`, description: found.c.summary ?? undefined }
    : { title: "Not found" };
}

export default async function CommunityPage({ params }) {
  const { slug } = await params;
  const found = await getCountry(slug);
  if (!found) notFound();
  const { c, supabase } = found;

  const [{ data: countries }, { data: items }, { data: mapped }] = await Promise.all([
    supabase.from("country_communities").select("slug, name").eq("is_published", true).order("sort_order").order("name"),
    supabase
      .from("news_events")
      .select("id, kind, title, event_date, published_at, report_path")
      .eq("status", "published")
      .eq("country_slug", c.slug),
    c.iso_code
      ? supabase.from("countries").select("id").eq("iso_code", c.iso_code).eq("is_visible", true).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  // Number of regulatory documents in the regulatory mapping section
  let docCount = 0;
  if (mapped?.id) {
    const { count } = await supabase
      .from("documents")
      .select("id", { count: "exact", head: true })
      .eq("country_id", mapped.id)
      .eq("status", "published");
    docCount = count ?? 0;
  }

  const mappingHref = mapped?.id ? `/assessment/countries/${c.iso_code.toLowerCase()}` : null;
  const joinHref = `/contact?country=${encodeURIComponent(c.name)}#join`;
  const milestones = parseMilestones(c.milestones);
  const resources = (items ?? []).sort((a, b) => dateOf(b).localeCompare(dateOf(a))).slice(0, 8);

  return (
    <main>
      {/* CC-06 Header: where you are, and the country switcher */}
      <section className="gt-pagehead cc-head">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb">
            <Link href="/">Home</Link> / <Link href="/communities">Country communities</Link> / {c.name}
          </p>
          <CountrySwitcher countries={countries ?? []} current={c.slug} />
        </div>
      </section>

      <div className="container cc-layout">
        {/* CC-07 The country card */}
        <article className="cc-main">
          <div className="cc-title">
            <h1>{c.name}</h1>
            <span className={statusClass(c.status)}>{statusText(c)}</span>
          </div>
          {(c.description || c.summary) && (
            <div className="cc-desc">
              {(c.description || c.summary).split(/\n\s*\n/).map((p, i) => <p key={i}>{p.trim()}</p>)}
            </div>
          )}
          {c.focus && <p className="cc-focus">Focus: {c.focus}</p>}
          <div className="gt-actions">
            <Link href={joinHref} className="btn btn-primary">Join the national group</Link>
            {mappingHref && <Link href={mappingHref} className="btn btn-outline">See regulatory mapping</Link>}
          </div>

          <div className="cc-section">
            <h2>Resources for {c.name}</h2>
            {resources.length === 0 && !docCount ? (
              <p className="muted">Reports, meetings and other resources for {c.name} will appear here.</p>
            ) : (
              <ul className="cc-res">
                {resources.map((r) => {
                  const pdf = PUBLICATION_KINDS.includes(r.kind) ? pdfUrl(supabase, r.report_path) : null;
                  return (
                    <li key={r.id}>
                      <Link href={`/resources/${r.id}`} className="cc-res-title">{r.title}</Link>
                      {pdf && <a href={pdf} target="_blank" rel="noopener noreferrer" download className="cc-res-dl">Download</a>}
                      <span className="rs-tag">{KIND_LABEL[r.kind]}</span>
                    </li>
                  );
                })}
                {docCount > 0 && (
                  <li>
                    <span className="cc-res-title">Telehealth regulatory documents ({docCount})</span>
                    <span className="rs-tag">Regulation</span>
                  </li>
                )}
              </ul>
            )}
          </div>

          {milestones.length > 0 && (
            <div className="cc-section">
              <h2>Milestones</h2>
              <ul className="cc-milestones">
                {milestones.map((m, i) => (
                  <li key={i}><strong>{m.when}</strong><span>{m.what}</span></li>
                ))}
              </ul>
            </div>
          )}
        </article>

        {/* CC-08 Convenors, next meeting, contact (placeholders until filled in the admin area) */}
        <aside className="cc-side">
          <div className="cc-box">
            <h2>Convenors</h2>
            <p>{c.convenors || "[Who chairs the community, and who acts as secretariat]"}</p>
          </div>
          <div className="cc-box">
            <h2>Next meeting</h2>
            <p>{c.next_meeting || "[Date · meeting rhythm, e.g. fortnightly virtual sessions]"}</p>
            {c.meeting_link ? (
              <a href={c.meeting_link} target="_blank" rel="noopener noreferrer" className="cc-side-link">Register ↗</a>
            ) : (
              !c.next_meeting && <p className="muted small">[Registration link]</p>
            )}
          </div>
          <div className="cc-box">
            <h2>Contact</h2>
            <p>{c.contact_name || "[Country coordinator name]"}</p>
            {c.contact_email ? (
              <a href={`mailto:${c.contact_email}`} className="cc-side-link">{c.contact_email}</a>
            ) : (
              <p className="muted small">[Coordinator email]</p>
            )}
          </div>
          <Link href="/communities" className="gt-row-link">← All country communities</Link>
        </aside>
      </div>
    </main>
  );
}