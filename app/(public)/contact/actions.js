"use server";

import { createClient } from "@/lib/supabase/server";

const clean = (v, max = 200) => String(v ?? "").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Saves a Contact or Join message. Used by both forms on the Contact page.
export async function sendMessage(prevState, formData) {
  // Spam trap: a hidden field people never see. Bots fill it in; we quietly ignore those.
  if (clean(formData.get("website"))) return { ok: true };

  const kind = formData.get("kind") === "join" ? "join" : "contact";
  const row = {
    kind,
    name: clean(formData.get("name")),
    email: clean(formData.get("email")),
    organisation: clean(formData.get("organisation")) || null,
    country: clean(formData.get("country"), 100) || null,
    role: clean(formData.get("role")) || null,
    join_as: kind === "join" ? clean(formData.get("join_as"), 100) || null : null,
    subject: kind === "contact" ? clean(formData.get("subject")) || null : null,
    message: clean(formData.get("message"), 5000) || null,
  };

  // Check the required fields
  if (!row.name) return { error: "Please enter your name." };
  if (!EMAIL.test(row.email)) return { error: "Please enter a valid email address." };
  if (kind === "contact" && !row.message) return { error: "Please write your message." };
  if (kind === "join" && !row.organisation) return { error: "Please enter your organisation." };
  if (kind === "join" && !row.join_as) return { error: "Please choose how you would like to join." };

  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert(row);
  if (error) return { error: "Sorry, your message could not be sent. Please try again." };

  return { ok: true };
}