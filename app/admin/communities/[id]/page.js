import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CommunityForm from "../CommunityForm";
import { deleteCommunity } from "../actions";

export const metadata = { title: "Edit country | Admin" };

export default async function EditCommunityPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: item } = await supabase.from("country_communities").select("*").eq("id", id).single();
  if (!item) notFound();

  return (
    <>
      <p className="breadcrumbs"><Link href="/admin/communities">Country communities</Link> / {item.name}</p>
      <h1>Edit {item.name}</h1>
      <p className="muted">
        Currently <strong>{item.is_published ? "published" : "hidden"}</strong>.{" "}
        <a href={`/communities/${item.slug}`} target="_blank" rel="noopener noreferrer">View the public page ↗</a>
      </p>
      <CommunityForm initial={item} />

      {/* Delete: no undo, so it sits on its own below the form */}
      <form action={deleteCommunity} className="card edit-card" style={{ marginTop: 24 }}>
        <input type="hidden" name="id" value={item.id} />
        <p><strong>Delete {item.name}</strong></p>
        <p className="muted small">
          This removes the country completely and can&apos;t be undone. To take it off the website for now, use
          &ldquo;Save as hidden&rdquo; instead.
        </p>
        <button className="btn btn-outline">Delete</button>
      </form>
    </>
  );
}