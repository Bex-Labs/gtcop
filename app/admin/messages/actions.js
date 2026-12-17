"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const STATUSES = ["new", "read", "spam"];

// Mark a message as read, new, spam or "not spam" (= new)
export async function setMessageStatus(formData) {
  const wanted = formData.get("status");
  const status = STATUSES.includes(wanted) ? wanted : "new";
  const supabase = await createClient();
  await supabase.from("contact_messages").update({ status }).eq("id", formData.get("id"));
  revalidatePath("/admin/messages");
  redirect(`/admin/messages?show=${formData.get("show") || "all"}`);
}

// Delete a message
export async function deleteMessage(formData) {
  const supabase = await createClient();
  await supabase.from("contact_messages").delete().eq("id", formData.get("id"));
  revalidatePath("/admin/messages");
  redirect(`/admin/messages?show=${formData.get("show") || "all"}&saved=deleted`);
}

// Delete everything in the Spam tab
export async function deleteAllSpam() {
  const supabase = await createClient();
  await supabase.from("contact_messages").delete().eq("status", "spam");
  revalidatePath("/admin/messages");
  redirect("/admin/messages?show=spam&saved=spam-deleted");
}