"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Publish / hide from the list
export async function setCommunityPublished(formData) {
  const published = formData.get("published") === "true";
  const supabase = await createClient();
  await supabase
    .from("country_communities")
    .update({ is_published: published, updated_at: new Date().toISOString() })
    .eq("id", formData.get("id"));
  revalidatePath("/", "layout");
  redirect(`/admin/communities?saved=${published ? "published" : "hidden"}`);
}

// Delete a country (from its edit page)
export async function deleteCommunity(formData) {
  const supabase = await createClient();
  await supabase.from("country_communities").delete().eq("id", formData.get("id"));
  revalidatePath("/", "layout");
  redirect("/admin/communities?saved=deleted");
}