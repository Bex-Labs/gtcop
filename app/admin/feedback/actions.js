"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Delete one answer (e.g. spam or a test)
export async function deleteFeedback(id) {
  const supabase = await createClient();
  await supabase.from("feedback").delete().eq("id", id);
  revalidatePath("/admin/feedback");
  redirect("/admin/feedback?saved=deleted");
}