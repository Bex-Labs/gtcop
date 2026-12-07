import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NewsForm from "../NewsForm";
import { deleteNews } from "../actions";

export const metadata = { title: "Edit | Admin" };

const NAMES = {
  webinar: "webinar", event: "event", news: "news post", blog: "blog post",
  report: "report", policy_brief: "policy brief", fact_sheet: "fact sheet",
  research: "research publication", case_study: "case study", presentation: "presentation",
};

export default async function EditNewsPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: item }, { data: countries }] = await Promise.all([
    supabase.from("news_events").select("*").eq("id", id).single(),
    supabase.from("country_communities").select("slug, name").order("name"),
  ]);
  if (!item) notFound();
  const name = NAMES[item.kind] ?? "post";

  return (
    <>
      <p className="breadcrumbs"><Link href="/admin/news">Resources</Link> / Edit</p>
      <h1>Edit {name}</h1>
      <p className="muted">
        Status: <strong>{item.status === "published" ? "Published" : "Draft"}</strong>.
        Saving as draft hides it from the public.
      </p>
      <NewsForm initial={item} countries={countries ?? []} />

      {/* Delete: no undo, so it sits on its own below the form */}
      <form action={deleteNews} className="card edit-card" style={{ marginTop: 24 }}>
        <input type="hidden" name="id" value={item.id} />
        <p><strong>Delete this {name}</strong></p>
        <p className="muted small">
          This removes it completely{item.report_path || item.image_path ? ", including its PDF and picture," : ""} and can&apos;t be undone.
          To just hide it, save it as a draft instead.
        </p>
        <button className="btn btn-outline">Delete</button>
      </form>
    </>
  );
}