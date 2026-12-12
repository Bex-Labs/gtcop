import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { KIND_LABEL } from "@/lib/resources";
import { deleteFeedback } from "./actions";

export const metadata = { title: "Feedback | GTCOP Admin" };

const TYPES = [
  { key: "", label: "All types" },
  { key: "webinar", label: "Webinars" },
  { key: "event", label: "Events" },
  { key: "publication", label: "Publications" },
];
const SESSION_KINDS = ["webinar", "event"];
const fmt = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function AdminFeedbackPage({ searchParams }) {
  const { q = "", type = "", item = "", saved } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("feedback")
    .select("id, item_id, item_title, item_kind, learned, helped, who, created_at")
    .order("created_at", { ascending: false });
  const all = data ?? [];

  // Numbers at the top
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const thisMonth = all.filter((f) => new Date(f.created_at) >= monthStart).length;

  // Responses per item
  const perItem = {};
  for (const f of all) {
    const key = f.item_id ?? f.item_title;
    perItem[key] ??= { id: f.item_id, title: f.item_title, kind: f.item_kind, count: 0, latest: f.created_at };
    perItem[key].count += 1;
  }
  const items = Object.values(perItem).sort((a, b) => b.count - a.count);

  // Filters: search words, type, one item
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const shown = all.filter((f) => {
    const text = [f.item_title, f.learned, f.helped, f.who].join(" ").toLowerCase();
    const typeOk =
      !type ||
      (type === "publication" ? !SESSION_KINDS.includes(f.item_kind) : f.item_kind === type);
    return words.every((w) => text.includes(w)) && typeOk && (!item || f.item_id === item);
  });
  const itemTitle = item ? all.find((f) => f.item_id === item)?.item_title : "";
  const csvHref = `/admin/feedback/csv?${new URLSearchParams({ q, type, item })}`;

  return (
    <>
      <div className="page-head">
        <h1>Feedback</h1>
        <a href={csvHref} className="btn btn-outline">Download spreadsheet (CSV)</a>
      </div>
      <p className="muted">
        Answers to “What did you learn?” and “How has this helped you?” from webinar, event and publication pages.
      </p>

      {saved === "deleted" && <div className="alert alert-success" role="status">Answer deleted.</div>}

      <div className="fb-stats">
        <div className="card"><strong>{all.length}</strong><span>responses in total</span></div>
        <div className="card"><strong>{thisMonth}</strong><span>this month</span></div>
        <div className="card"><strong>{items.length}</strong><span>items with feedback</span></div>
      </div>

      <form className="filter-bar fb-filters" role="search">
        <label htmlFor="q" className="visually-hidden">Search answers</label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Search answers, items or names" />
        <label htmlFor="type" className="visually-hidden">Type</label>
        <select id="type" name="type" defaultValue={type}>
          {TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
        </select>
        {item && <input type="hidden" name="item" value={item} />}
        <button className="btn btn-primary">Search</button>
        {(q || type || item) && <Link href="/admin/feedback" className="btn btn-outline">Clear</Link>}
      </form>

      {all.length === 0 ? (
        <div className="card notice">
          <p><strong>No feedback yet.</strong></p>
          <p className="muted">
            Answers appear here when people fill in the two questions on a past webinar or event, or on a publication.
          </p>
        </div>
      ) : (
        <div className="fb-layout">
          <section className="fb-answers">
            <h2>{itemTitle ? `Answers for: ${itemTitle}` : "Latest answers"} <span className="muted small">({shown.length})</span></h2>
            {shown.length === 0 && <p className="muted">Nothing matches your search.</p>}
            {/* One form for the delete buttons */}
            <form>
              {shown.map((f) => (
                <article key={f.id} className="card fb-answer">
                  <div className="fb-answer-head">
                    <span>
                      <span className="gi-tag fb-tag">{KIND_LABEL[f.item_kind] ?? "Item"}</span>{" "}
                      {f.item_id ? (
                        <Link href={`/resources/${f.item_id}`} target="_blank"><strong>{f.item_title}</strong></Link>
                      ) : (
                        <strong>{f.item_title}</strong>
                      )}
                    </span>
                    <span className="muted small">{fmt(f.created_at)} · {f.who || "Anonymous"}</span>
                  </div>
                  {f.learned && <p><span className="fb-label">Learned:</span> {f.learned}</p>}
                  {f.helped && <p><span className="fb-label">Helped:</span> {f.helped}</p>}
                  <button className="link-button fb-delete" formAction={deleteFeedback.bind(null, f.id)}>Delete</button>
                </article>
              ))}
            </form>
          </section>

          <aside className="card fb-items">
            <h2>Responses per item</h2>
            <table className="table">
              <thead>
                <tr><th>Item</th><th>Type</th><th>#</th><th>Latest</th></tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id ?? it.title}>
                    <td>
                      {it.id ? <Link href={`/admin/feedback?item=${it.id}`}>{it.title}</Link> : it.title}
                    </td>
                    <td>{KIND_LABEL[it.kind] ?? "—"}</td>
                    <td><strong>{it.count}</strong></td>
                    <td className="muted">{fmt(it.latest)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </aside>
        </div>
      )}
    </>
  );
}