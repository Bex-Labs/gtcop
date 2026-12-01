import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { setNewsStatus } from "./actions";

export const metadata = { title: "Events, webinars & news | Admin" };

const MESSAGES = {
  published: "Published.",
  draft: "Saved as draft (not public).",
  deleted: "Deleted.",
};

const GROUPS = [
  { key: "webinar", label: "Webinars", dated: true },
  { key: "event", label: "Events", dated: true },
  { key: "news", label: "News", dated: false },
  { key: "blog", label: "Blog posts", dated: false },
];

const fmt = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function AdminNewsPage({ searchParams }) {
  const { saved } = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase
    .from("news_events")
    .select("id, kind, title, status, event_date, published_at, updated_at, report_path, report_body, recording_url")
    .order("updated_at", { ascending: false });
  const items = data ?? [];

  return (
    <>
      <div className="page-head">
        <h1>Events, webinars &amp; news</h1>
        <Link href="/admin/news/new" className="btn btn-primary">Add new</Link>
      </div>

      {MESSAGES[saved] && <div className="alert alert-success" role="status">{MESSAGES[saved]}</div>}

      {/* Jump links to each group */}
      <nav className="filter-tabs" aria-label="Jump to">
        {GROUPS.map((g) => (
          <a key={g.key} href={`#${g.key}`}>{g.label} ({items.filter((i) => i.kind === g.key).length})</a>
        ))}
      </nav>

      {GROUPS.map((g) => {
        const rows = items
          .filter((i) => i.kind === g.key)
          .sort((a, b) => (g.dated ? String(b.event_date).localeCompare(String(a.event_date)) : 0));
        return (
          <section key={g.key} id={g.key} className="card section-card">
            <h2>{g.label} ({rows.length})</h2>
            {rows.length === 0 ? (
              <p className="muted">Nothing added yet.</p>
            ) : (
              <div className="table-scroll">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>{g.dated ? "Date" : "Posted"}</th>
                      {g.key === "webinar" && <th>Report / recording</th>}
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const isLive = r.status === "published";
                      const hasReport = r.report_body || r.report_path;
                      return (
                        <tr key={r.id}>
                          <td>{r.title}</td>
                          <td>{g.dated ? (r.event_date ? fmt(r.event_date) : "—") : fmt(r.published_at)}</td>
                          {g.key === "webinar" && (
                            <td>
                              {hasReport ? "Report" : <span className="muted">No report yet</span>}
                              {r.recording_url && " · Recording"}
                            </td>
                          )}
                          <td>
                            <span className={`badge ${isLive ? "badge-live" : "badge-hidden"}`}>
                              {isLive ? "Published" : "Draft"}
                            </span>
                          </td>
                          <td>
                            <div className="row-actions">
                              <Link href={`/admin/news/${r.id}`} className="btn btn-outline">Edit</Link>
                              <form action={setNewsStatus} className="inline-form">
                                <input type="hidden" name="id" value={r.id} />
                                <input type="hidden" name="status" value={isLive ? "draft" : "published"} />
                                <button className="btn btn-outline">{isLive ? "Unpublish" : "Publish"}</button>
                              </form>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}