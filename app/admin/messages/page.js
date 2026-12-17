import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { setMessageStatus, deleteMessage, deleteAllSpam } from "./actions";

export const metadata = { title: "Messages | Admin" };

const fmt = (d) =>
  new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

const BADGE = {
  new: { label: "New", className: "badge-live" },
  read: { label: "Read", className: "badge-hidden" },
  spam: { label: "Spam", className: "badge-error" },
};

export default async function AdminMessagesPage({ searchParams }) {
  const { show = "all", saved } = await searchParams; // show: all, contact, join, spam
  const supabase = await createClient();

  const { data } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });
  const everything = data ?? [];
  const spam = everything.filter((m) => m.status === "spam");
  const real = everything.filter((m) => m.status !== "spam"); // All, Contact and Join never show spam

  const items =
    show === "spam" ? spam : show === "all" ? real : real.filter((m) => m.kind === show);
  const newCount = (k) => real.filter((m) => m.status === "new" && (k === "all" || m.kind === k)).length;

  const tab = (key, label, count) => (
    <Link href={`/admin/messages?show=${key}`} className={show === key ? "active" : ""}>
      {label} {count > 0 && `(${count}${key === "spam" ? "" : " new"})`}
    </Link>
  );

  // One small button form (status change or delete)
  const statusButton = (m, status, label) => (
    <form action={setMessageStatus} className="inline-form">
      <input type="hidden" name="id" value={m.id} />
      <input type="hidden" name="show" value={show} />
      <input type="hidden" name="status" value={status} />
      <button className="btn btn-outline">{label}</button>
    </form>
  );

  return (
    <>
      <div className="page-head">
        <h1>Messages</h1>
      </div>
      <p className="muted">From the Contact form and the Join GTCOP form on the public site.</p>

      {saved === "deleted" && <div className="alert alert-success" role="status">Deleted.</div>}
      {saved === "spam-deleted" && <div className="alert alert-success" role="status">All spam deleted.</div>}

      <nav className="filter-tabs" aria-label="Show">
        {tab("all", "All", newCount("all"))}
        {tab("contact", "Contact", newCount("contact"))}
        {tab("join", "Join requests", newCount("join"))}
        {tab("spam", "Spam", spam.length)}
      </nav>

      {show === "spam" && (
        <div className="card">
          <p className="muted">
            Messages that look like sales pitches or bots. They don&apos;t send an email alert. If a real message is
            here by mistake, open it and click <strong>Not spam</strong>.
          </p>
          {spam.length > 0 && (
            <form action={deleteAllSpam} className="inline-form">
              <button className="btn btn-outline">Delete all spam</button>
            </form>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <div className="card"><p className="muted">{show === "spam" ? "No spam." : "No messages yet."}</p></div>
      ) : (
        <div className="admin-messages">
          {items.map((m) => {
            const badge = BADGE[m.status] ?? BADGE.new;
            return (
              <details key={m.id} className="card admin-message">
                <summary>
                  <span className={`badge ${badge.className}`}>{badge.label}</span>{" "}
                  <strong>{m.kind === "join" ? `Join request: ${m.join_as ?? ""}` : m.subject || "Message"}</strong>
                  <span className="muted small"> · {m.name} · {fmt(m.created_at)}</span>
                </summary>

                {m.status === "spam" && m.spam_reason && (
                  <p className="muted small">Caught by the spam filter: {m.spam_reason}</p>
                )}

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
                  {m.status === "spam" ? (
                    statusButton(m, "new", "Not spam")
                  ) : (
                    <>
                      <a href={`mailto:${m.email}`} className="btn btn-primary">Reply by email</a>
                      {statusButton(m, m.status === "new" ? "read" : "new", m.status === "new" ? "Mark as read" : "Mark as new")}
                      {statusButton(m, "spam", "Mark as spam")}
                    </>
                  )}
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