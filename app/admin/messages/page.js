import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { setMessageStatus, deleteMessage } from "./actions";

export const metadata = { title: "Messages | Admin" };

const fmt = (d) =>
  new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default async function AdminMessagesPage({ searchParams }) {
  const { show = "all", saved } = await searchParams; // show: all, contact, join
  const supabase = await createClient();

  const { data } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });
  const all = data ?? [];
  const items = show === "all" ? all : all.filter((m) => m.kind === show);
  const newCount = (k) => all.filter((m) => m.status === "new" && (k === "all" || m.kind === k)).length;

  const tab = (key, label) => (
    <Link href={`/admin/messages?show=${key}`} className={show === key ? "active" : ""}>
      {label} {newCount(key) > 0 && `(${newCount(key)} new)`}
    </Link>
  );

  return (
    <>
      <div className="page-head">
        <h1>Messages</h1>
      </div>
      <p className="muted">From the Contact form and the Join GTCOP form on the public site.</p>

      {saved === "deleted" && <div className="alert alert-success" role="status">Deleted.</div>}

      <nav className="filter-tabs" aria-label="Show">
        {tab("all", "All")}
        {tab("contact", "Contact")}
        {tab("join", "Join requests")}
      </nav>

      {items.length === 0 ? (
        <div className="card"><p className="muted">No messages yet.</p></div>
      ) : (
        <div className="admin-messages">
          {items.map((m) => {
            const isNew = m.status === "new";
            return (
              <details key={m.id} className="card admin-message">
                <summary>
                  <span className={`badge ${isNew ? "badge-live" : "badge-hidden"}`}>{isNew ? "New" : "Read"}</span>{" "}
                  <strong>{m.kind === "join" ? `Join request: ${m.join_as ?? ""}` : m.subject || "Message"}</strong>
                  <span className="muted small"> · {m.name} · {fmt(m.created_at)}</span>
                </summary>

                <dl className="admin-message-details">
                  <dt>Name</dt><dd>{m.name}</dd>
                  <dt>Email</dt><dd><a href={`mailto:${m.email}`}>{m.email}</a></dd>
                  {m.organisation && (<><dt>Organisation</dt><dd>{m.organisation}</dd></>)}
                  {m.country && (<><dt>Country</dt><dd>{m.country}</dd></>)}
                  {m.role && (<><dt>Role</dt><dd>{m.role}</dd></>)}
                  {m.join_as && (<><dt>Join as</dt><dd>{m.join_as}</dd></>)}
                </dl>
                {m.message && <p className="admin-message-text">{m.message}</p>}

                <div className="row-actions">
                  <a href={`mailto:${m.email}`} className="btn btn-primary">Reply by email</a>
                  <form action={setMessageStatus} className="inline-form">
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="show" value={show} />
                    <input type="hidden" name="status" value={isNew ? "read" : "new"} />
                    <button className="btn btn-outline">{isNew ? "Mark as read" : "Mark as new"}</button>
                  </form>
                  <form action={deleteMessage} className="inline-form">
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="show" value={show} />
                    <button className="btn btn-outline">Delete</button>
                  </form>
                </div>
              </details>
            );
          })}
        </div>
      )}
    </>
  );
}