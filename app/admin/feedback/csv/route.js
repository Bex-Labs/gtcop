import { createClient } from "@/lib/supabase/server";

const SESSION_KINDS = ["webinar", "event"];
// Put a value in quotes for the spreadsheet, and stop formulas from running
const cell = (v) => {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

// /admin/feedback/csv → downloads the feedback (with the same filters as the page) as a spreadsheet
export async function GET(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Please sign in.", { status: 401 });

  const params = new URL(request.url).searchParams;
  const words = (params.get("q") ?? "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const type = params.get("type") ?? "";
  const item = params.get("item") ?? "";

  // Only admins can read feedback (the database checks this too)
  const { data } = await supabase
    .from("feedback")
    .select("item_title, item_kind, learned, helped, who, created_at, item_id")
    .order("created_at", { ascending: false });

  const rows = (data ?? []).filter((f) => {
    const text = [f.item_title, f.learned, f.helped, f.who].join(" ").toLowerCase();
    const typeOk = !type || (type === "publication" ? !SESSION_KINDS.includes(f.item_kind) : f.item_kind === type);
    return words.every((w) => text.includes(w)) && typeOk && (!item || f.item_id === item);
  });

  const lines = [
    ["Date", "Item", "Type", "What did you learn?", "How has this helped you?", "Name or organisation"].map(cell).join(","),
    ...rows.map((f) =>
      [f.created_at.slice(0, 10), f.item_title, f.item_kind, f.learned, f.helped, f.who || "Anonymous"].map(cell).join(",")
    ),
  ];
  const today = new Date().toISOString().slice(0, 10);
  return new Response("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="gtcop-feedback-${today}.csv"`,
    },
  });
}