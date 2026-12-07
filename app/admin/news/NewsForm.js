"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Everything in Resources is added with this one form
const KIND_GROUPS = [
  { label: "Webinars and events", kinds: [["webinar", "Webinar"], ["event", "Event"]] },
  { label: "Publications", kinds: [["report", "Report"], ["policy_brief", "Policy brief"], ["fact_sheet", "Fact sheet"],
    ["research", "Research"], ["case_study", "Case study"], ["presentation", "Presentation"]] },
  { label: "Blog and news", kinds: [["blog", "Blog post"], ["news", "News"]] },
];
const PUBLICATIONS = ["report", "policy_brief", "fact_sheet", "research", "case_study", "presentation"];

const PDF_BUCKET = "event-reports";
const IMAGE_BUCKET = "resource-images";
const MAX_PDF = 200 * 1024 * 1024; // 200 MB
const MAX_IMAGE = 10 * 1024 * 1024; // 10 MB
const isLink = (v) => /^https?:\/\//i.test(v);
const fileName = (path) => path?.split("/").pop().replace(/^\d+-/, "");
const safe = (name) => `${Date.now()}-${name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

export default function NewsForm({ initial, countries = [] }) {
  const router = useRouter();
  const intentRef = useRef("draft"); // which button was clicked
  const [kind, setKind] = useState(initial?.kind ?? "webinar");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isSession = kind === "webinar" || kind === "event"; // has a date, time, place, summary, report, recording
  const isPublication = PUBLICATIONS.includes(kind);
  const isPost = kind === "blog" || kind === "news";
  const hasPdf = isSession || isPublication;
  const currentPdf = fileName(initial?.report_path);
  const currentImage = fileName(initial?.image_path);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const val = (name) => (form.get(name) ?? "").toString().trim();

    const title = val("title");
    const date = isSession || isPublication ? val("event_date") : "";
    const link = val("link_url");
    const recording = isSession ? val("recording_url") : "";
    const pdf = hasPdf ? form.get("report_file") : null;
    const image = form.get("image_file");
    const hasNewPdf = pdf && pdf.size > 0;
    const hasNewImage = image && image.size > 0;

    // Check before saving
    if (!title) return setError("Enter a title.");
    if ((isSession || isPublication) && !date) return setError(isPublication ? "Choose the publication date." : `Choose the date of the ${kind}.`);
    if (link && !isLink(link)) return setError("The link must start with https://");
    if (recording && !isLink(recording)) return setError("The recording link must start with https://");
    if (hasNewPdf && !pdf.name.toLowerCase().endsWith(".pdf")) return setError("The file must be a PDF.");
    if (hasNewPdf && pdf.size > MAX_PDF) return setError("The PDF is larger than 200 MB.");
    if (hasNewImage && !/\.(jpe?g|png|webp)$/i.test(image.name)) return setError("The picture must be a JPG, PNG or WebP file.");
    if (hasNewImage && image.size > MAX_IMAGE) return setError("The picture is larger than 10 MB.");

    setSaving(true);
    const supabase = createClient();
    const uploaded = []; // so we can tidy up if saving fails

    // 1. Upload the PDF and/or picture (if chosen)
    let fileFields = {};
    if (hasNewPdf) {
      const path = safe(pdf.name);
      const { error: e } = await supabase.storage.from(PDF_BUCKET).upload(path, pdf, { contentType: "application/pdf" });
      if (e) { setSaving(false); return setError("The PDF could not be uploaded. Please try again."); }
      uploaded.push([PDF_BUCKET, path]);
      fileFields.report_path = path;
      fileFields.report_size = pdf.size;
    } else if (form.get("remove_pdf") === "on" || !hasPdf) {
      fileFields.report_path = null;
      fileFields.report_size = null;
    }
    if (hasNewImage) {
      const path = safe(image.name);
      const { error: e } = await supabase.storage.from(IMAGE_BUCKET).upload(path, image, { contentType: image.type });
      if (e) {
        for (const [b, p] of uploaded) await supabase.storage.from(b).remove([p]);
        setSaving(false);
        return setError("The picture could not be uploaded. Please try again.");
      }
      uploaded.push([IMAGE_BUCKET, path]);
      fileFields.image_path = path;
    } else if (form.get("remove_image") === "on") {
      fileFields.image_path = null;
    }

    // 2. Only one publication can be "Featured" at a time
    const featured = isPublication && form.get("is_featured") === "on";
    if (featured) {
      let q = supabase.from("news_events").update({ is_featured: false }).eq("is_featured", true);
      if (initial) q = q.neq("id", initial.id);
      await q;
    }

    // 3. Save the details
    const row = {
      kind,
      title,
      summary: val("summary") || null,
      body: val("body") || null,
      event_date: date || null,
      event_time: isSession ? val("event_time") || null : null,
      location: isSession ? val("location") || null : null,
      link_url: link || null,
      speakers: isSession ? val("speakers") || null : null,
      report_body: isSession ? val("report_body") || null : null,
      recording_url: recording || null,
      author: isPost ? val("author") || null : null,
      country_slug: val("country_slug") || null,
      is_featured: featured,
      status: intentRef.current === "publish" ? "published" : "draft",
      updated_at: new Date().toISOString(),
      ...fileFields,
    };

    const { error: saveError } = initial
      ? await supabase.from("news_events").update(row).eq("id", initial.id)
      : await supabase.from("news_events").insert(row);

    if (saveError) {
      for (const [b, p] of uploaded) await supabase.storage.from(b).remove([p]);
      setSaving(false);
      return setError("Could not save. Please try again.");
    }

    // Old files are no longer used once replaced or removed
    if (initial?.report_path && "report_path" in fileFields && fileFields.report_path !== initial.report_path) {
      await supabase.storage.from(PDF_BUCKET).remove([initial.report_path]);
    }
    if (initial?.image_path && "image_path" in fileFields && fileFields.image_path !== initial.image_path) {
      await supabase.storage.from(IMAGE_BUCKET).remove([initial.image_path]);
    }

    router.push(`/admin/news?saved=${row.status}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="card edit-card" noValidate>
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <label htmlFor="kind">Type *</label>
      <select id="kind" value={kind} onChange={(e) => setKind(e.target.value)}>
        {KIND_GROUPS.map((g) => (
          <optgroup key={g.label} label={g.label}>
            {g.kinds.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </optgroup>
        ))}
      </select>

      <label htmlFor="title">Title *</label>
      <input id="title" name="title" defaultValue={initial?.title ?? ""} />

      <label htmlFor="country_slug">Country (optional)</label>
      <select id="country_slug" name="country_slug" defaultValue={initial?.country_slug ?? ""}>
        <option value="">Not about one country</option>
        {countries.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
      </select>
      <p className="muted small">Pick a country to also show this under &ldquo;Resources for …&rdquo; on that country&apos;s page.</p>

      <label htmlFor="summary">Short description (optional)</label>
      <input id="summary" name="summary" defaultValue={initial?.summary ?? ""} />
      <p className="muted small">One or two sentences. Shown in lists, cards and on the homepage.</p>

      {/* Date: sessions and publications */}
      {(isSession || isPublication) && (
        <>
          <label htmlFor="event_date">{isPublication ? "Publication date *" : "Date *"}</label>
          <input id="event_date" name="event_date" type="date" defaultValue={initial?.event_date ?? ""} />
          {isPublication && <p className="muted small">If you only know the month, pick the 1st of that month.</p>}
        </>
      )}

      {isSession && (
        <>
          <label htmlFor="event_time">Time (optional)</label>
          <input id="event_time" name="event_time" placeholder="e.g. 10:00–11:30 WAT" defaultValue={initial?.event_time ?? ""} />

          <label htmlFor="location">Where (optional)</label>
          <input id="location" name="location" placeholder="e.g. Online, or Nairobi" defaultValue={initial?.location ?? ""} />
        </>
      )}

      {isPost && (
        <>
          <label htmlFor="author">Author (optional)</label>
          <input id="author" name="author" placeholder="e.g. Dapo Awobeku, Senior Program Officer" defaultValue={initial?.author ?? ""} />
        </>
      )}

      <label htmlFor="body">
        {isSession ? "Summary (optional)" : isPublication ? "About this publication (optional)" : "Full text (optional)"}
      </label>
      <textarea id="body" name="body" rows={isPost ? 14 : 6} defaultValue={initial?.body ?? ""} />
      <p className="muted small">
        {isSession
          ? "What was discussed: shown on the webinar or event page. Leave a blank line between paragraphs."
          : "Leave a blank line between paragraphs. Start a line with “## ” for a heading, or “- ” for a bullet point."}
      </p>

      <label htmlFor="link_url">{isSession ? "Registration link (optional)" : "Link (optional)"}</label>
      <input id="link_url" name="link_url" type="url" placeholder="https://" defaultValue={initial?.link_url ?? ""} />
      <p className="muted small">
        {isSession ? "Shown as a Register button while the date is still ahead." : "An outside page for more information. Opens in a new tab."}
      </p>

      {/* Webinars and events: speakers, report and recording */}
      {isSession && (
        <fieldset className="admin-fieldset">
          <legend>Speakers, report and recording</legend>

          <label htmlFor="speakers">Speakers (optional)</label>
          <textarea id="speakers" name="speakers" rows={3} placeholder={"One per line, e.g.\nDr Ada Obi, Ministry of Health, Nigeria"}
            defaultValue={initial?.speakers ?? ""} />

          <label htmlFor="report_body">Report text (optional)</label>
          <textarea id="report_body" name="report_body" rows={12} defaultValue={initial?.report_body ?? ""} />
          <p className="muted small">
            Shown on its own report page. Start a line with &ldquo;## &rdquo; for a heading, or &ldquo;- &rdquo; for a bullet point.
          </p>

          <label htmlFor="recording_url">Recording link (optional)</label>
          <input id="recording_url" name="recording_url" type="url" placeholder="https://youtube.com/…"
            defaultValue={initial?.recording_url ?? ""} />
          <p className="muted small">YouTube, Vimeo, Zoom or Google Drive. Opens in a new tab.</p>
        </fieldset>
      )}

      {/* PDF: report for sessions, the publication itself for publications */}
      {hasPdf && (
        <fieldset className="admin-fieldset">
          <legend>{isPublication ? "The publication (PDF)" : "Report PDF"}</legend>
          {currentPdf && (
            <p className="muted small">
              Current PDF: {currentPdf}{" "}
              <label className="inline-check"><input type="checkbox" name="remove_pdf" /> Remove it</label>
            </p>
          )}
          <label htmlFor="report_file">{currentPdf ? "Replace with a new PDF (optional)" : "Upload a PDF (optional)"}</label>
          <input id="report_file" name="report_file" type="file" accept=".pdf,application/pdf" />
          <p className="muted small">PDF only, up to 200 MB. Visitors can download it.</p>
        </fieldset>
      )}

      {/* Picture: blog photo, or a publication's cover */}
      {(isPost || isPublication) && (
        <fieldset className="admin-fieldset">
          <legend>{isPublication ? "Cover picture" : "Photo"}</legend>
          {currentImage && (
            <p className="muted small">
              Current picture: {currentImage}{" "}
              <label className="inline-check"><input type="checkbox" name="remove_image" /> Remove it</label>
            </p>
          )}
          <label htmlFor="image_file">{currentImage ? "Replace the picture (optional)" : "Upload a picture (optional)"}</label>
          <input id="image_file" name="image_file" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" />
          <p className="muted small">
            JPG, PNG or WebP, up to 10 MB. {isPublication ? "Tip: a picture of the report's front page." : "Shown on the blog card and at the top of the post."}
          </p>

          {isPublication && (
            <label className="inline-check admin-featured">
              <input type="checkbox" name="is_featured" defaultChecked={!!initial?.is_featured} />
              Show this in the big &ldquo;Featured&rdquo; box on the Resources page (replaces the current one)
            </label>
          )}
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