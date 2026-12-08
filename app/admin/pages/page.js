import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PAGES, pageByKey, pageFields } from "@/lib/site";
import { savePage } from "./actions";

export const metadata = { title: "Pages | GTCOP Admin" };

export default async function AdminPagesPage({ searchParams }) {
  const { page: pageKey = PAGES[0].key, saved, error } = await searchParams;
  const page = pageByKey(pageKey) ?? PAGES[0];
  const supabase = await createClient();

  // What is saved now (an empty box means the page shows the original wording)
  const { data } = await supabase
    .from("site_content")
    .select("key, value, updated_at")
    .in("key", pageFields(page).map((f) => f.key));
  const savedText = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
  const lastSaved = (data ?? []).map((r) => r.updated_at).sort().pop() ?? "never";

  return (
    <>
      <div className="page-head">
        <h1>Pages</h1>
        <Link href={page.path} target="_blank" className="btn btn-outline">View page ↗</Link>
      </div>
      <p className="muted">
        Change the words and links on each page. The design stays the same. If you empty a box, the page goes back
        to the original wording, so nothing can go blank.
      </p>

      {/* One tab per page (more pages are added in the next steps) */}
      <nav className="filter-tabs" aria-label="Pages">
        {PAGES.map((p) => (
          <Link key={p.key} href={`/admin/pages?page=${p.key}`} className={p.key === page.key ? "active" : undefined}>
            {p.label}
          </Link>
        ))}
      </nav>

      {saved && <div className="alert alert-success" role="status">Saved. The {page.label} page now shows your changes.</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {/* key= reloads the boxes with the newly saved text */}
      <form key={`${page.key}-${lastSaved}`} action={savePage} className="pages-form">
        <input type="hidden" name="page" value={page.key} />

        {page.sections.map((s, i) => (
          <details key={s.title} className="card pages-section" open={i === 0}>
            <summary>
              <span className="pages-section-title">{s.title}</span>
              <span className="muted small">{s.where}</span>
            </summary>
            {s.fields.length === 0 && <p className="muted pages-none">Nothing to edit here: {s.where}.</p>}
            <div className="pages-fields">
              {s.fields.map((f) => (
                <div key={f.key} className={f.half ? "pages-half" : "pages-full"}>
                  <label htmlFor={f.key}>{f.label}</label>
                  {f.type === "textarea" ? (
                    <textarea
                      id={f.key}
                      name={f.key}
                      rows={f.rows ?? 3}
                      defaultValue={(savedText[f.key] ?? "").trim() || f.default}
                      placeholder={f.default}
                    />
                  ) : (
                    <input id={f.key} name={f.key} defaultValue={(savedText[f.key] ?? "").trim() || f.default} placeholder={f.default} />
                  )}
                  {f.link && <p className="muted small pages-hint">A page on this site (starts with /) or a full web address.</p>}
                </div>
              ))}
            </div>
          </details>
        ))}

        <p className="muted small">
          Each box shows what the page says now. In long texts, leave an empty line between paragraphs. To go back to
          the original wording, empty the box and save.
        </p>
        <div className="form-actions pages-save">
          <button className="btn btn-primary">Save changes</button>
        </div>
      </form>
    </>
  );
}