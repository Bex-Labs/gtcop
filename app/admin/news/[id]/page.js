import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NewsForm from "../NewsForm";
import { deleteNews } from "../actions";

export const metadata = { title: "Edit | Admin" };

const NAMES = { webinar: "webinar", event: "event", news: "news post", blog: "blog post" };

export default async function EditNewsPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: item } = await supabase.from("news_events").select("*").eq("id", id).single();
  if (!item) notFound();
  const name = NAMES[item.kind] ?? "post";

  return (
    <>
      <p className="breadcrumbs"><Link href="/admin/news">Events, webinars &amp; news</Link> / Edit</p>
      <h1>Edit {name}</h1>
      <p className="muted">
        Status: <strong>{item.status === "published" ? "Published" : "Draft"}</strong>.
        Saving as draft hides it from the public.
      </p>
      <NewsForm initial={item} />

      {/* Delete: no undo, so it sits on its own below the form */}
      <form action={deleteNews} className="card edit-card" style={{ marginTop: 24 }}>
        <input type="hidden" name="id" value={item.id} />
        <p><strong>Delete this {name}</strong></p>
        <p className="muted small">
          This removes it completely{item.report_path ? ", including its report PDF," : ""} and can&apos;t be undone.
          To just hide it, save it as a draft instead.
        </p>
        <button className="btn btn-outline">Delete</button>
      </form>
    </>
  );
}