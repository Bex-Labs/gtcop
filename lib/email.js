import "server-only";
import { Resend } from "resend";
import { createAdminClient } from "@/lib/supabase/admin";

const SITE = process.env.SITE_URL ?? "http://localhost:3000";
const LOGO =
  "https://xegitmjstjqldfmujhhu.supabase.co/storage/v1/object/public/site-files/email/gtcop-email-logo-white.png";

// Makes user-typed text (titles, reasons) safe to put inside an email
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Sends an email. It NEVER throws: a failed email must not stop an upload or approval.
export async function sendEmail({ to, subject, html, replyTo }) {
  if (!process.env.RESEND_API_KEY || !to || (Array.isArray(to) && to.length === 0)) return;
  const resend = new Resend(process.env.RESEND_API_KEY);
  // One email per person, so one bad address can't stop the others
  // (and admins don't see each other's addresses)
  const list = Array.isArray(to) ? to : [to];
  for (const [i, address] of list.entries()) {
    // Resend allows about 2 emails a second, so wait a little between them
    if (i > 0) await new Promise((resolve) => setTimeout(resolve, 600));
    try {
      const { error } = await resend.emails.send({
        from: process.env.EMAIL_FROM ?? "GTCOP <noreply@gtcop.net>",
        to: address,
        subject,
        html,
        ...(replyTo ? { replyTo } : {}), // "Reply" in the inbox goes to this person
      });
      if (error) console.error("Email not sent:", error.message);
    } catch (err) {
      console.error("Email not sent:", err.message);
    }
  }
}

// Emails of all active admins
export async function adminEmails() {
  const admin = createAdminClient();
  const [{ data: profiles }, { data: list }] = await Promise.all([
    admin.from("profiles").select("id").eq("role", "admin").eq("is_active", true),
    admin.auth.admin.listUsers({ perPage: 1000 }),
  ]);
  const ids = new Set((profiles ?? []).map((p) => p.id));
  // Skip username-only accounts (e.g. dapo@gtcop.local): they have no real inbox
  return (list?.users ?? [])
    .filter((u) => ids.has(u.id) && u.email && !u.email.endsWith("@gtcop.local"))
    .map((u) => u.email);
}

// Email of one user
export async function userEmail(userId) {
  if (!userId) return null;
  const { data } = await createAdminClient().auth.admin.getUserById(userId);
  return data?.user?.email ?? null;
}

// The GTCOP email design: teal band with the logo, gold line, white body, beige footer
// (the same look as the sign-in and invite emails sent by Supabase)
const DEFAULT_NOTE = "This is an automatic message about the GTCOP regulatory mapping. Please don't reply to this email.";

function layout(heading, body, note = DEFAULT_NOTE) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F9F8F4;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F9F8F4;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#FFFFFF;border:2px solid #1B3038;font-family:Arial,Helvetica,sans-serif;">
<tr><td bgcolor="#0B4454" style="background:#0B4454;padding:24px 32px;">
<img src="${LOGO}" width="150" height="65" alt="GTCOP, Global Telehealth Community of Practice" style="display:block;border:0;width:150px;height:65px;">
</td></tr>
<tr><td style="height:4px;line-height:4px;font-size:0;background:#B79443;">&nbsp;</td></tr>
<tr><td style="padding:32px 32px 16px;font-size:16px;line-height:24px;color:#1B3038;">
<h1 style="margin:0 0 20px;font-size:24px;line-height:30px;color:#1B3038;">${heading}</h1>
${body}
</td></tr>
<tr><td style="padding:20px 32px;background:#F0EBDD;font-size:12px;line-height:18px;color:#5C6670;">
<strong style="color:#1B3038;">Global Telehealth Community of Practice</strong><br>
<a href="https://www.gtcop.net" style="color:#0B4454;">www.gtcop.net</a><br>
${note}
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

const p = (text) => `<p style="margin:0 0 16px;">${text}</p>`;

// A teal button that works in every email app, with the plain link underneath
const button = (href, text) => `
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 20px;">
<tr><td bgcolor="#0B4454" style="background:#0B4454;">
<a href="${href}" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:bold;letter-spacing:0.5px;color:#FFFFFF;text-decoration:none;text-transform:uppercase;">${text}</a>
</td></tr></table>
<p style="margin:0 0 16px;font-size:13px;line-height:20px;color:#5C6670;">Or open this link: <a href="${href}" style="color:#0B4454;word-break:break-all;">${href}</a></p>`;

// The document's title in a small outlined box
const docBox = (title) =>
  `<p style="margin:0 0 20px;padding:14px 18px;background:#F9F8F4;border:2px solid #1B3038;font-weight:bold;">${esc(title)}</p>`;

// To admins: a country submitted something
export function newSubmissionEmail({ title, country, contributor }) {
  return {
    subject: `New document to review: ${title}`,
    html: layout(
      "A new document is waiting for review",
      p(`<strong>${esc(contributor || "A contributor")}</strong> (${esc(country)}) submitted a document for the regulatory mapping:`) +
        docBox(title) +
        p("It stays hidden from the public site until you approve it.") +
        button(`${SITE}/admin/review`, "Open Pending review")
    ),
  };
}

// To the contributor: approved or sent back
export function outcomeEmail({ title, approved, reason, documentId }) {
  return approved
    ? {
        subject: `Approved: ${title}`,
        html: layout(
          "Your document is now public",
          p("Good news. The GTCOP team has reviewed and approved your document:") +
            docBox(title) +
            p("It now appears on the GTCOP regulatory mapping. Thank you for your contribution.") +
            button(`${SITE}/documents/${documentId}`, "View the document")
        ),
      }
    : {
        subject: `Changes needed: ${title}`,
        html: layout(
          "Your document needs some changes",
          p("The GTCOP team has reviewed your document and asked for some changes before it can be published:") +
            docBox(title) +
            `<p style="margin:0 0 20px;padding:14px 18px;background:#F0EBDD;border-left:4px solid #B79443;"><strong>Feedback:</strong> ${esc(reason)}</p>` +
            p("Please make the changes and submit it again from your dashboard.") +
            button(`${SITE}/contributor`, "Fix and resubmit")
        ),
      };
}

// To admins: someone sent the Contact form or a Join request (Get involved)
export function contactMessageEmail(m) {
  const join = m.kind === "join";
  const rows = [
    ["Name", m.name],
    ["Email", m.email],
    ["Organisation", m.organisation],
    ["Country", m.country],
    ["Role", m.role],
    ["Wants to join as", m.join_as],
    ["Subject", m.subject],
  ]
    .filter(([, v]) => v)
    .map(
      ([label, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#5C6670;white-space:nowrap;vertical-align:top;">${label}</td><td style="padding:6px 0;font-weight:bold;">${esc(v)}</td></tr>`
    )
    .join("");
  const message = m.message
    ? `<p style="margin:0 0 20px;padding:14px 18px;background:#F9F8F4;border:2px solid #1B3038;white-space:pre-line;">${esc(m.message)}</p>`
    : "";
  return {
    subject: join ? `New join request: ${m.name}` : `New message: ${m.subject || m.name}`,
    html: layout(
      join ? "Someone wants to join GTCOP" : "A new message from the website",
      p(join ? "A new request came in from the Get involved page:" : "A new message came in from the Contact page:") +
        `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;font-size:15px;line-height:22px;">${rows}</table>` +
        message +
        button(`${SITE}/admin/messages`, "Open Messages"),
      `This is an automatic message from the GTCOP website. Reply to this email to answer ${esc(m.name)} directly.`
    ),
  };
}