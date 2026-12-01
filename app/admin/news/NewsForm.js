"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const KINDS = [
  { value: "webinar", label: "Webinar" },
  { value: "event", label: "Event" },
  { value: "news", label: "News" },
  { value: "blog", label: "Blog post" },
];
const MAX_BYTES = 200 * 1024 * 1024; // 200 MB
const BUCKET = "event-reports";
const isLink = (v) => /^https?:\/\//i.test(v);

export default function NewsForm({ initial }) {
  const router = useRouter();
  const intentRef = useRef("draft"); // which button was clicked
  const [kind, setKind] = useState(initial?.kind ?? "webinar");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isDated = kind === "event" || kind === "webinar";
  const isWebinar = kind === "webinar";
  const currentPdf = initial?.report_path?.split("/").pop().replace(/^\d+-/, "");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const val = (name) => (form.get(name) ?? "").toString().trim();

    const title = val("title");
    const eventDate = isDated ? val("event_date") : "";
    const link = val("link_url");
    const recording = isWebinar ? val("recording_url") : "";
    const file = isWebinar ? form.get("report_file") : null;
    const hasFile = file && file.size > 0;
    const removePdf = isWebinar && form.get("remove_pdf") === "on";

    // Check before saving
    if (!title) return setError("Enter a title.");
    if (isDated && !eventDate) return setError(`Choose the date of the ${kind}.`);
    if (link && !isLink(link)) return setError("The link must start with https://");
    if (recording && !isLink(recording)) return setError("The recording link must start with https://");
    if (hasFile) {
      if (!file.name.toLowerCase().endsWith(".pdf")) return setError("The report must be a PDF file.");
      if (file.size > MAX_BYTES) return setError("The PDF is larger than 200 MB.");
    }

    setSaving(true);
    const supabase = createClient();

    // 1. Upload the report PDF (if one was chosen)
    let pdfFields = {};
    if (hasFile) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${Date.now()}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: "application/pdf" });
      if (uploadError) {
        setSaving(false);
        return setError("The PDF could not be uploaded. Please try again.");
      }
      pdfFields = { report_path: path, report_size: file.size };
    } else if (removePdf || !isWebinar) {
      pdfFields = { report_path: null, report_size: null };
    }

    // 2. Save the details
    const row = {
      kind,
      title,
      summary: val("summary") || null,
      body: val("body") || null,
      event_date: isDated ? eventDate : null,
      event_time: isDated ? val("event_time") || null : null,
      location: isDated ? val("location") || null : null,
      link_url: link || null,
      speakers: isWebinar ? val("speakers") || null : null,
      report_body: isWebinar ? val("report_body") || null : null,
      recording_url: recording || null,
      status: intentRef.current === "publish" ? "published" : "draft",
      updated_at: new Date().toISOString(),
      ...pdfFields,
    };

    const { error: saveError } = initial
      ? await supabase.from("news_events").update(row).eq("id", initial.id)
      : await supabase.from("news_events").insert(row);

    if (saveError) {
      // Don't leave an unused file behind
      if (pdfFields.report_path) await supabase.storage.from(BUCKET).remove([pdfFields.report_path]);
      setSaving(false);
      return setError("Could not save. Please try again.");
    }

    // The old PDF is no longer used once it has been replaced or removed
    if (initial?.report_path && "report_path" in pdfFields && pdfFields.report_path !== initial.report_path) {
      await supabase.storage.from(BUCKET).remove([initial.report_path]);
    }

    router.push(`/admin/news?saved=${row.status}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="card edit-card" noValidate>
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <label htmlFor="kind">Type *</label>
      <select id="kind" value={kind} onChange={(e) => setKind(e.target.value)}>
        {KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
      </select>

      <label htmlFor="title">Title *</label>
      <input id="title" name="title" defaultValue={initial?.title ?? ""} />

      <label htmlFor="summary">Short description (optional)</label>
      <input id="summary" name="summary" defaultValue={initial?.summary ?? ""} />
      <p className="muted small">One or two sentences. Shown in lists and on the homepage.</p>

      {/* Events and webinars have a date, time and place */}
      {isDated && (
        <>
          <label htmlFor="event_date">Date *</label>
          <input id="event_date" name="event_date" type="date" defaultValue={initial?.event_date ?? ""} />

          <label htmlFor="event_time">Time (optional)</label>
          <input id="event_time" name="event_time" placeholder="e.g. 10:00–11:30 WAT" defaultValue={initial?.event_time ?? ""} />

          <label htmlFor="location">Where (optional)</label>
          <input id="location" name="location" placeholder="e.g. Online, or Nairobi" defaultValue={initial?.location ?? ""} />
        </>
      )}

      <label htmlFor="body">{isDated ? "About this " + kind + " (optional)" : "Full text (optional)"}</label>
      <textarea id="body" name="body" rows={6} defaultValue={initial?.body ?? ""} />

      <label htmlFor="link_url">{isDated ? "Registration link (optional)" : "Link (optional)"}</label>
      <input id="link_url" name="link_url" type="url" placeholder="https://" defaultValue={initial?.link_url ?? ""} />
      <p className="muted small">
        {isDated ? "Shown as a Register button while the date is still ahead." : "Shown as a “Read more” link. Opens in a new tab."}
      </p>

      {/* Webinars only: speakers, report and recording */}
      {isWebinar && (
        <fieldset className="admin-fieldset">
          <legend>Webinar report and recording</legend>

          <label htmlFor="speakers">Speakers (optional)</label>
          <textarea id="speakers" name="speakers" rows={3} placeholder={"One per line, e.g.\nDr Ada Obi, Ministry of Health, Nigeria"}
            defaultValue={initial?.speakers ?? ""} />

          <label htmlFor="report_body">Report text (optional)</label>
          <textarea id="report_body" name="report_body" rows={12} defaultValue={initial?.report_body ?? ""} />
          <p className="muted small">
            Shown on its own report page. Leave a blank line between paragraphs. Start a line with
            &ldquo;## &rdquo; for a heading, or &ldquo;- &rdquo; for a bullet point.
          </p>

          <label htmlFor="report_file">{currentPdf ? "Replace report PDF (optional)" : "Report PDF (optional)"}</label>
          {currentPdf && (
            <p className="muted small">
              Current PDF: {currentPdf}{" "}
              <label className="inline-check">
                <input type="checkbox" name="remove_pdf" /> Remove it
              </label>
            </p>
          )}
          <input id="report_file" name="report_file" type="file" accept=".pdf,application/pdf" />
          <p className="muted small">PDF only, up to 200 MB. Visitors can download it.</p>

          <label htmlFor="recording_url">Recording link (optional)</label>
          <input id="recording_url" name="recording_url" type="url" placeholder="https://youtube.com/…"
            defaultValue={initial?.recording_url ?? ""} />
          <p className="muted small">YouTube, Vimeo, Zoom or Google Drive. Opens in a new tab.</p>
        </fieldset>
      )}

      <div className="form-actions">
        <Link href="/admin/news" className="btn btn-outline">Cancel</Link>
        <button type="submit" className="btn btn-outline" disabled={saving}
          onClick={() => (intentRef.current = "draft")}>
          Save as draft
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}
          onClick={() => (intentRef.current = "publish")}>
          {saving ? "Saving…" : "Publish"}
        </button>
      </div>
    </form>
  );
}