"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const back = (formData, saved) => {
  const q = formData.get("q");
  redirect(`/admin/news?saved=${saved}${q ? `&q=${encodeURIComponent(q)}` : ""}`);
};

async function setStatus(ids, status) {
  if (!ids.length) return;
  const supabase = await createClient();
  await supabase
    .from("news_events")
    .update({ status, updated_at: new Date().toISOString() })
    .in("id", ids);
  revalidatePath("/", "layout");
}

// One row's Publish / Unpublish button (the id and status are fixed with .bind on the page)
export async function setRowStatus(id, status, formData) {
  const next = status === "published" ? "published" : "draft";
  await setStatus([String(id)], next);
  back(formData, next);
}

// "Publish selected" / "Unpublish selected" (the ticked boxes)
async function setTicked(formData, status) {
  const ids = formData.getAll("ids").map(String).filter(Boolean);
  if (!ids.length) return back(formData, "none");
  await setStatus(ids, status);
  back(formData, `${status}-${ids.length}`);
}
export async function publishSelected(formData) {
  return setTicked(formData, "published");
}
export async function unpublishSelected(formData) {
  return setTicked(formData, "draft");
}

// "Publish all drafts" in one group (only the ones shown, so a search narrows it)
export async function publishAllDrafts(formData) {
  const ids = formData.getAll("draft_ids").map(String).filter(Boolean);
  if (!ids.length) return back(formData, "none");
  await setStatus(ids, "published");
  back(formData, `published-${ids.length}`);
}

// Delete an item (from its edit page), with its PDF and picture if it has them
export async function deleteNews(formData) {
  const supabase = await createClient();
  const id = formData.get("id");

  const { data: item } = await supabase.from("news_events").select("report_path, image_path").eq("id", id).single();
  await supabase.from("news_events").delete().eq("id", id);
  if (item?.report_path) await supabase.storage.from("event-reports").remove([item.report_path]);
  if (item?.image_path) await supabase.storage.from("resource-images").remove([item.image_path]);

  revalidatePath("/", "layout");
  redirect("/admin/news?saved=deleted");
}