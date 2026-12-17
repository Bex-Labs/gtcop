"use server";

import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail, adminEmails, contactMessageEmail } from "@/lib/email";
import { spamReason } from "@/lib/spam";

const clean = (v, max = 200) => String(v ?? "").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Saves a Contact message (Contact page) or a Join request (Get involved page).
export async function sendMessage(prevState, formData) {
  // Spam trap: a hidden field people never see. Bots fill it in; we quietly ignore those.
  if (clean(formData.get("website"))) return { ok: true };

  const kind = formData.get("kind") === "join" ? "join" : "contact";

  // For Join requests, the tick boxes are added to the message so the secretariat sees them in Admin → Messages
  let message = clean(formData.get("message"), 5000);
  if (kind === "join") {
    const interests = formData.getAll("interests").map((v) => clean(v, 60)).filter(Boolean);
    const extra = [
      interests.length ? `Interested in: ${interests.join(", ")}` : "",
      formData.get("updates") === "yes" ? "Send me GTCOP updates: Yes" : "Send me GTCOP updates: No",
    ].filter(Boolean);
    message = [message, ...extra].filter(Boolean).join("\n\n");
  }

  const row = {
    kind,
    name: clean(formData.get("name")),
    email: clean(formData.get("email")),
    organisation: clean(formData.get("organisation")) || null,
    country: clean(formData.get("country"), 100) || null,
    role: clean(formData.get("role")) || null,
    join_as: kind === "join" ? clean(formData.get("join_as"), 100) || null : null,
    subject: kind === "contact" ? clean(formData.get("subject")) || null : null,
    message: message || null,
  };

  // Check the required fields
  if (!row.name) return { error: "Please enter your name." };
  if (!EMAIL.test(row.email)) return { error: "Please enter a valid email address." };
  if (kind === "contact" && !row.message) return { error: "Please write your message." };
  if (kind === "join" && !row.organisation) return { error: "Please enter your organisation." };
  if (kind === "join" && !row.join_as) return { error: "Please choose how you would like to join." };

  // Spam check: spam is kept (Spam tab in Admin → Messages) but gets no email alert
  const reason = spamReason({ ...row, elapsed: Number(formData.get("elapsed")) });
  row.status = reason ? "spam" : "new";
  row.spam_reason = reason;

  // Saved with the server's own key (this code only runs on the server), so the "spam" status is accepted
  const { error } = await createAdminClient().from("contact_messages").insert(row);
  if (error) return { error: "Sorry, your message could not be sent. Please try again." };

  // Tell the admins by email, only for real messages. "after" sends it once the visitor already sees "Thank you",
  // so the form stays fast. If the email fails, the message is still safe in Admin → Messages.
  if (!reason) {
    after(async () => {
      const { subject, html } = contactMessageEmail(row);
      await sendEmail({ to: await adminEmails(), subject, html, replyTo: row.email });
    });
  }

  // The visitor always sees "Thank you", so spammers can't tell they were filtered
  return { ok: true };
}