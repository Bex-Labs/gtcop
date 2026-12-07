import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { setRowStatus, publishSelected, unpublishSelected, publishAllDrafts } from "./actions";

export const metadata = { title: "Resources | Admin" };

const TYPE_LABEL = {
  webinar: "Webinar", event: "Event", news: "News", blog: "Blog post",
  report: "Report", policy_brief: "Policy brief", fact_sheet: "Fact sheet",
  research: "Research", case_study: "Case study", presentation: "Presentation",
};

const GROUPS = [
  { key: "publications", label: "Publications", kinds: ["report", "policy_brief", "fact_sheet", "research", "case_study", "presentation"], dated: true },
  { key: "webinars", label: "Webinars", kinds: ["webinar"], dated: true },
  { key: "events", label: "Events", kinds: ["event"], dated: true },
  { key: "posts", label: "Blog & news", kinds: ["blog", "news"], dated: false },
];

function message(saved) {
  if (!saved) return null;
  if (saved === "deleted") return "Deleted.";
  if (saved === "none") return "Nothing was selected.";
  const [status, n] = saved.split("-");
  const what = n ? `${n} ${n === "1" ? "item" : "items"}` : "Item";
  return status === "published" ? `${what} published.` : `${what} saved as draft (not public).`;
}

const fmt = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function AdminResourcesPage({ searchParams }) {
  const { saved, q = "", status = "" } = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase
    .from("news_events")
    .select("id, kind, title, status, event_date, published_at, updated_at, report_path, report_body, recording_url, body, is_featured, summary, author, country_slug")
    .order("updated_at", { ascending: false });

  // Search: every word must appear somewhere in the item's title, summary, author, country,
  // its type ("report", "webinar"…) or its group ("publications", "blog & news"…).
  // So "publications", "webinar", "malawi" or "impact report" all work.
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const term = words.join(" ");
  const searchText = (i) => {
    const group = GROUPS.find((g) => g.kinds.includes(i.kind));
    return [i.title, i.summary, i.author, i.country_slug, TYPE_LABEL[i.kind], i.kind, group?.label, group?.key]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .replace(/_/g, " ");
  };
  const items = (data ?? []).filter((i) => {
    const text = searchText(i);
    return words.every((w) => text.includes(w)) && (!status || i.status === status);
  });
  const msg = message(saved);

  return (
    <>
      <div className="page-head">
        <h1>Resources</h1>
        <Link href="/admin/news/new" className="btn btn-primary">Add new</Link>
      </div>
      <p className="muted">Publications, webinars, events, blog posts and news. Everything published here shows on the Resources page.</p>

      {msg && <div className="alert alert-success" role="status">{msg}</div>}

      {/* Search across every group */}
      <form className="filter-bar admin-res-search" role="search">
        <label htmlFor="q" className="visually-hidden">Search resources</label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Search by title or type, e.g. report, webinar, Malawi" />
        <label htmlFor="status" className="visually-hidden">Status</label>
        <select id="status" name="status" defaultValue={status}>
          <option value="">Drafts and published</option>
          <option value="draft">Drafts only</option>
          <option value="published">Published only</option>
        </select>
        <button className="btn btn-primary">Search</button>
        {(q || status) && <Link href="/admin/news" className="btn btn-outline">Clear</Link>}
      </form>

      {/* Jump links to each group */}
      <nav className="filter-tabs" aria-label="Jump to">
        {GROUPS.map((g) => (
          <a key={g.key} href={`#${g.key}`}>{g.label} ({items.filter((i) => g.kinds.includes(i.kind)).length})</a>
        ))}
      </nav>

      {GROUPS.map((g) => {
        const rows = items
          .filter((i) => g.kinds.includes(i.kind))
          .sort((a, b) => (g.dated ? String(b.event_date).localeCompare(String(a.event_date)) : 0));
        const drafts = rows.filter((r) => r.status !== "published");
        const isSession = g.key === "webinars" || g.key === "events";

        return (
          <section key={g.key} id={g.key} className="card section-card">
            <h2>{g.label} ({rows.length})</h2>
            {rows.length === 0 ? (
              <p className="muted">{term || status ? "Nothing matches your search." : "Nothing added yet."}</p>
            ) : (
              /* One form per group: tick boxes + bulk buttons + each row's own button */
              <form>
                <input type="hidden" name="q" value={q} />
                {drafts.map((d) => <input key={d.id} type="hidden" name="draft_ids" value={d.id} />)}

                <div className="admin-bulk">
                  <span className="muted small">With ticked items:</span>
                  <button className="btn btn-outline" formAction={publishSelected}>Publish selected</button>
                  <button className="btn btn-outline" formAction={unpublishSelected}>Unpublish selected</button>
                  {drafts.length > 0 && (
                    <button className="btn btn-primary admin-bulk-all" formAction={publishAllDrafts}>
                      Publish all {drafts.length} {drafts.length === 1 ? "draft" : "drafts"} here
                    </button>
                  )}
                </div>

                <div className="table-scroll">
                  <table className="table">
                    <thead>
                      <tr>
                        <th><span className="visually-hidden">Select</span></th>
                        <th>Title</th>
                        {!isSession && <th>Type</th>}
                        <th>{g.dated ? "Date" : "Posted"}</th>
                        {isSession && <th>Summary / report / recording</th>}
                        {g.key === "publications" && <th>PDF</th>}
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => {
                        const isLive = r.status === "published";
                        const has = [r.body && "Summary", (r.report_body || r.report_path) && "Report", r.recording_url && "Recording"].filter(Boolean);
                        return (
                          <tr key={r.id}>
                            <td>
                              <input type="checkbox" name="ids" value={r.id} aria-label={`Select ${r.title}`} />
                            </td>
                            <td>
                              {r.title}
                              {r.is_featured && <> <span className="badge badge-live">Featured</span></>}
                            </td>
                            {!isSession && <td>{TYPE_LABEL[r.kind]}</td>}
                            <td>{g.dated ? (r.event_date ? fmt(r.event_date) : "—") : fmt(r.published_at)}</td>
                            {isSession && <td>{has.length ? has.join(" · ") : <span className="muted">None yet</span>}</td>}
                            {g.key === "publications" && <td>{r.report_path ? "Yes" : <span className="muted">No PDF yet</span>}</td>}
                            <td>
                              <span className={`badge ${isLive ? "badge-live" : "badge-hidden"}`}>
                                {isLive ? "Published" : "Draft"}
                              </span>
                            </td>
                            <td>
                              <div className="row-actions">
                                <Link href={`/admin/news/${r.id}`} className="link-button">Edit</Link>
                                {/* .bind fixes which item and which status this button sets */}
                                <button
                                  className="link-button"
                                  formAction={setRowStatus.bind(null, r.id, isLive ? "draft" : "published")}
                                >
                                  {isLive ? "Unpublish" : "Publish"}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </form>
            )}
          </section>
        );
      })}
    </>
  );
}