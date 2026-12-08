"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { listByKey } from "@/lib/site";

const back = (listKey, extra = "") => redirect(`/admin/lists?list=${listKey}${extra}`);
const done = (listKey, saved) => {
  revalidatePath("/", "layout"); // update the public site straight away
  back(listKey, `&saved=${saved}`);
};

// All cards of one list, in their current order
async function rowsOf(supabase, listKey) {
  const { data } = await supabase
    .from("site_lists")
    .select("id, sort_order")
    .eq("list_key", listKey)
    .order("sort_order")
    .order("created_at");
  return data ?? [];
}

// Add a new card, or save changes to one (the edit panel)
export async function saveItem(formData) {
  const list = listByKey(String(formData.get("list_key")));
  if (!list) return redirect("/admin/lists");
  const id = String(formData.get("id") ?? "");

  const data = {};
  for (const f of list.fields) {
    const v = String(formData.get(f.name) ?? "").trim();
    if (v) data[f.name] = v;
  }
  const missing = list.fields.find((f) => f.required && !data[f.name]);
  if (missing) {
    return back(list.key, `&edit=${id || "new"}&error=${encodeURIComponent(`Please fill in “${missing.label}”.`)}`);
  }
  const is_shown = formData.get("is_shown") === "on";

  const supabase = await createClient();
  if (id) {
    await supabase
      .from("site_lists")
      .update({ data, is_shown, updated_at: new Date().toISOString() })
      .eq("id", id);
  } else {
    const rows = await rowsOf(supabase, list.key);
    const last = rows.length ? rows[rows.length - 1].sort_order : 0;
    await supabase.from("site_lists").insert({ list_key: list.key, data, is_shown, sort_order: last + 10 });
  }
  done(list.key, "saved");
}

// Hide / Show one card
export async function toggleShown(id, listKey, show) {
  const supabase = await createClient();
  await supabase
    .from("site_lists")
    .update({ is_shown: show, updated_at: new Date().toISOString() })
    .eq("id", id);
  done(listKey, show ? "shown" : "hidden");
}

// Move one card up (-1) or down (+1)
export async function moveItem(id, listKey, direction) {
  const supabase = await createClient();
  const rows = await rowsOf(supabase, listKey);
  const i = rows.findIndex((r) => r.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= rows.length) return back(listKey);

  [rows[i], rows[j]] = [rows[j], rows[i]];
  // Renumber the whole list 10, 20, 30… so the order is always clean
  await Promise.all(
    rows.map((r, n) => supabase.from("site_lists").update({ sort_order: (n + 1) * 10 }).eq("id", r.id))
  );
  done(listKey, "moved");
}

// Delete one card (from its edit panel)
export async function deleteItem(id, listKey) {
  const supabase = await createClient();
  await supabase.from("site_lists").delete().eq("id", id);
  done(listKey, "deleted");
}

// An empty list: add the starting cards (the same ones the site showed before)
export async function addStarters(listKey) {
  const list = listByKey(listKey);
  if (!list) return redirect("/admin/lists");
  const supabase = await createClient();
  await supabase.from("site_lists").insert(
    list.starters.map((data, n) => ({ list_key: list.key, data, is_shown: true, sort_order: (n + 1) * 10 }))
  );
  done(list.key, "starters");
}