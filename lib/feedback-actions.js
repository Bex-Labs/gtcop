"use server";

import { createClient } from "@/lib/supabase/server";

const clean = (v, max) => String(v ?? "").trim().slice(0, max);
const isId = (v) => /^[0-9a-f-]{36}$/i.test(v);

// Saves one answer to the two feedback questions
export async function sendFeedback(prevState, formData) {
  // Spam trap: bots fill in the hidden box; quietly ignore them
  if (clean(formData.get("website"), 200)) return { ok: true };

  const itemId = clean(formData.get("item_id"), 40);
  const learned = clean(formData.get("learned"), 3000);
  const helped = clean(formData.get("helped"), 3000);
  const who = clean(formData.get("who"), 200);
  if (!learned && !helped) return { error: "Please answer at least one of the two questions." };
  if (!isId(itemId)) return { error: "Sorry, something went wrong. Please refresh the page and try again." };

  const supabase = await createClient();
  // Keep the item's title and type with the answer (so it still makes sense if the item is deleted later)
  const { data: item } = await supabase
    .from("news_events")
    .select("title, kind")
    .eq("id", itemId)
    .eq("status", "published")
    .single();
  if (!item) return { error: "Sorry, this item is no longer available." };

  const { error } = await supabase.from("feedback").insert({
    item_id: itemId,
    item_title: item.title,
    item_kind: item.kind,
    learned: learned || null,
    helped: helped || null,
    who: who || null,
  });
  if (error) return { error: "Sorry, your feedback could not be sent. Please try again." };
  return { ok: true };
}