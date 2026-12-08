import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { LISTS, listByKey } from "@/lib/site";
import { saveItem, toggleShown, moveItem, deleteItem, addStarters } from "./actions";
import ImageField from "./ImageField";

export const metadata = { title: "Lists | GTCOP Admin" };

const MESSAGES = {
  saved: "Saved. The site now shows your changes.",
  shown: "Shown on the site.",
  hidden: "Hidden. It stays saved here but no longer shows on the site.",
  moved: "Order changed.",
  deleted: "Deleted.",
  starters: "Starting cards added. Edit them to put in the real details.",
};

export default async function AdminListsPage({ searchParams }) {
  const { list: listKey = LISTS[0].key, edit = "", saved, error } = await searchParams;
  const list = listByKey(listKey) ?? LISTS[0];
  const supabase = await createClient();

  const { data } = await supabase
    .from("site_lists")
    .select("id, data, is_shown, sort_order")
    .eq("list_key", list.key)
    .order("sort_order")
    .order("created_at");
  const rows = data ?? [];
  const editing = edit === "new" ? { id: "", data: {}, is_shown: true } : rows.find((r) => r.id === edit);
  const [first, second] = list.fields;

  return (
    <>
      <div className="page-head">
        <h1>Lists</h1>
        <Link href={`/admin/lists?list=${list.key}&edit=new`} className="btn btn-primary">
          + Add {list.one}
        </Link>
      </div>
      <p className="muted">
        The cards that appear on the website. Add, edit, hide or change the order. Hidden cards stay saved here but
        don&apos;t show on the site.
      </p>

      {/* One tab per list (more lists are added in the next steps) */}
      <nav className="filter-tabs" aria-label="Lists">
        {LISTS.map((l) => (
          <Link key={l.key} href={`/admin/lists?list=${l.key}`} className={l.key === list.key ? "active" : undefined}>
            {l.label}
          </Link>
        ))}
      </nav>

      {saved && MESSAGES[saved] && <div className="alert alert-success" role="status">{MESSAGES[saved]}</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <div className="lists-layout">
        <section className="card lists-main">
          <p className="muted small">
            Shown on <Link href={list.page} target="_blank">{list.shownOn} ↗</Link> · {rows.length}{" "}
            {rows.length === 1 ? "card" : "cards"}
          </p>

          {rows.length === 0 ? (
            <div className="lists-empty">
              <p><strong>This list is empty</strong>, so this part of the page is hidden on the site.</p>
              <form>
                <button className="btn btn-outline" formAction={addStarters.bind(null, list.key)}>
                  Add the starting cards
                </button>
              </form>
            </div>
          ) : (
            /* One form for the table: each button runs its own action */
            <form>
              <table className="table lists-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>{first.label}</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={r.id} className={r.id === edit ? "is-editing" : undefined}>
                      <td className="lists-order">
                        <button
                          className="link-button"
                          formAction={moveItem.bind(null, r.id, list.key, -1)}
                          disabled={i === 0}
                          aria-label={`Move ${r.data[first.name]} up`}
                        >
                          ↑
                        </button>
                        <button
                          className="link-button"
                          formAction={moveItem.bind(null, r.id, list.key, 1)}
                          disabled={i === rows.length - 1}
                          aria-label={`Move ${r.data[first.name]} down`}
                        >
                          ↓
                        </button>
                      </td>
                      <td>
                        {r.data.logo && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={r.data.logo} alt="" className="lists-thumb" />
                        )}
                        <strong>{r.data[first.name]}</strong>
                        {second && r.data[second.name] && <span className="muted small lists-sub">{r.data[second.name]}</span>}
                      </td>
                      <td>
                        <span className={`badge ${r.is_shown ? "badge-live" : "badge-hidden"}`}>
                          {r.is_shown ? "Shown" : "Hidden"}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <Link href={`/admin/lists?list=${list.key}&edit=${r.id}`} className="link-button">Edit</Link>
                          <button className="link-button" formAction={toggleShown.bind(null, r.id, list.key, !r.is_shown)}>
                            {r.is_shown ? "Hide" : "Show"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </form>
          )}
        </section>

        {/* Edit panel: opens when you click Edit or "+ Add" */}
        {editing && (
          <section className="card lists-edit" aria-labelledby="edit-title">
            <h2 id="edit-title">{editing.id ? `Edit: ${editing.data[first.name] ?? ""}` : `New ${list.one}`}</h2>
            {/* key= reloads the boxes when you switch to another card */}
            <form key={editing.id || "new"} action={saveItem} noValidate>
              <input type="hidden" name="list_key" value={list.key} />
              <input type="hidden" name="id" value={editing.id} />

              {list.fields.map((f) =>
                f.type === "image" ? (
                  <ImageField
                    key={f.name}
                    name={f.name}
                    label={f.label}
                    folder={f.folder}
                    initial={editing.data[f.name] ?? ""}
                  />
                ) : (
                <div key={f.name}>
                  <label htmlFor={`f-${f.name}`}>{f.label}{f.required ? " *" : ""}</label>
                  {f.type === "textarea" ? (
                    <textarea id={`f-${f.name}`} name={f.name} rows={3} defaultValue={editing.data[f.name] ?? ""} />
                  ) : (
                    <input id={`f-${f.name}`} name={f.name} defaultValue={editing.data[f.name] ?? ""} />
                  )}
                  {f.hint && <p className="muted small lists-hint">{f.hint}</p>}
                </div>
                )
              )}

              <label className="lists-check">
                <input type="checkbox" name="is_shown" defaultChecked={editing.is_shown} />
                <span>Show on the site</span>
              </label>

              <div className="form-actions lists-buttons">
                <button className="btn btn-primary">Save</button>
                <Link href={`/admin/lists?list=${list.key}`} className="btn btn-outline">Cancel</Link>
                {editing.id && (
                  <button className="link-button lists-delete" formAction={deleteItem.bind(null, editing.id, list.key)}>
                    Delete
                  </button>
                )}
              </div>
            </form>
          </section>
        )}
      </div>
    </>
  );
}