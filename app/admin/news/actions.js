"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Publish / unpublish from the list
export async function setNewsStatus(formData) {
  const status = formData.get("status") === "published" ? "published" : "draft";
  const supabase = await createClient();

  await supabase
    .from("news_events")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", formData.get("id"));

  revalidatePath("/", "layout");
  redirect(`/admin/news?saved=${status}`);
}

// Delete a post (from its edit page), and its report PDF if it has one
export async function deleteNews(formData) {
  const supabase = await createClient();
  const id = formData.get("id");

  const { data: item } = await supabase.from("news_events").select("report_path").eq("id", id).single();
  await supabase.from("news_events").delete().eq("id", id);
  if (item?.report_path) await supabase.storage.from("event-reports").remove([item.report_path]);

  revalidatePath("/", "layout");
  redirect("/admin/news?saved=deleted");
}