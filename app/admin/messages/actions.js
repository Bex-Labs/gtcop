"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Mark a message as read or new
export async function setMessageStatus(formData) {
  const status = formData.get("status") === "read" ? "read" : "new";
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