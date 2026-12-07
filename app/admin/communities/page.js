import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { setCommunityPublished } from "./actions";

export const metadata = { title: "Country communities | Admin" };

const MESSAGES = { published: "Saved and published.", hidden: "Saved as hidden (not public).", deleted: "Deleted." };

export default async function AdminCommunitiesPage({ searchParams }) {
  const { saved } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("country_communities")
    .select("id, name, slug, status, since_year, iso_code, contact_name, is_published, sort_order")
    .order("sort_order")
    .order("name");
  const rows = data ?? [];

  return (
    <>
      <div className="page-head">
        <h1>Country communities</h1>
        <Link href="/admin/communities/new" className="btn btn-primary">Add country</Link>
      </div>
      <p className="muted">The national telehealth communities shown on the Country communities page.</p>

      {MESSAGES[saved] && <div className="alert alert-success" role="status">{MESSAGES[saved]}</div>}

      <section className="card section-card">
        {rows.length === 0 ? (
          <p className="muted">No countries yet.</p>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr><th>Order</th><th>Country</th><th>Status</th><th>Mapping code</th><th>Coordinator</th><th>Shown</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.sort_order}</td>
                    <td><strong>{r.name}</strong></td>
                    <td>{r.status}{r.since_year ? ` · ${r.since_year}` : ""}</td>
                    <td>{r.iso_code ?? <span className="muted">—</span>}</td>
                    <td>{r.contact_name ?? <span className="muted">Not added yet</span>}</td>
                    <td>
                      <span className={`badge ${r.is_published ? "badge-live" : "badge-hidden"}`}>
                        {r.is_published ? "Published" : "Hidden"}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <Link href={`/admin/communities/${r.id}`} className="btn btn-outline">Edit</Link>
                        <a href={`/communities/${r.slug}`} className="btn btn-outline" target="_blank" rel="noopener noreferrer">View</a>
                        <form action={setCommunityPublished} className="inline-form">
                          <input type="hidden" name="id" value={r.id} />
                          <input type="hidden" name="published" value={r.is_published ? "false" : "true"} />
                          <button className="btn btn-outline">{r.is_published ? "Hide" : "Publish"}</button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}