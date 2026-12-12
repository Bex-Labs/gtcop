"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { pageByKey, pageFields } from "@/lib/site";

const isLink = (v) => /^(https?:\/\/|\/|#|mailto:)/i.test(v);

// Saves every box on one page tab. An empty box goes back to the original wording.
export async function savePage(formData) {
  const page = pageByKey(String(formData.get("page")));
  if (!page) return redirect("/admin/pages");

  const now = new Date().toISOString();
  const rows = pageFields(page).map((f) => ({
    key: f.key,
    value: String(formData.get(f.key) ?? "").trim(),
    updated_at: now,
  }));

  // Links must be a page on this site (/…) or a full web address (https://…)
  const bad = pageFields(page).find((f) => {
    const v = rows.find((r) => r.key === f.key).value;
    return f.link && v && !isLink(v);
  });
  if (bad) {
    const msg = `“${bad.label}” must start with / (a page on this site) or https:// (another website).`;
    return redirect(`/admin/pages?page=${page.key}&error=${encodeURIComponent(msg)}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.from("site_content").upsert(rows);
  if (error) {
    return redirect(`/admin/pages?page=${page.key}&error=${encodeURIComponent("Could not save. Please try again.")}`);
  }

  revalidatePath("/", "layout"); // update the public site straight away
  redirect(`/admin/pages?page=${page.key}&saved=1`);
}