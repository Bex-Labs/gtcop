"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SETTINGS, IMPACT_PATH_KEY } from "@/lib/site";

const BUCKET = "site-files";
const isLink = (v) => /^https?:\/\//i.test(v) || v.startsWith("/");
const MAX_MB = 200;

export default function SettingsForm({ initial }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [removePdf, setRemovePdf] = useState(false);
  const currentPath = initial[IMPACT_PATH_KEY];

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(SETTINGS.map((s) => [s.key, String(form.get(s.key) ?? "").trim()]));
    const file = form.get("impact_pdf");

    // Check before saving
    for (const s of SETTINGS) {
      if (values[s.key] && !isLink(values[s.key])) {
        return setError(`“${s.label}” must be a web address starting with https:// (or a page on this site starting with /).`);
      }
    }
    if (file && file.size > 0) {
      if (file.type !== "application/pdf") return setError("The impact report must be a PDF file.");
      if (file.size > MAX_MB * 1024 * 1024) return setError(`The PDF is too big (the limit is ${MAX_MB} MB).`);
    }

    setSaving(true);
    const supabase = createClient();
    let path = removePdf ? "" : currentPath;

    // 1. Upload a new PDF (the old one is removed afterwards)
    if (file && file.size > 0) {
      const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
      const newPath = `impact-report/${Date.now()}-${safeName}`;
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(newPath, file, { contentType: "application/pdf" });
      if (upErr) {
        setSaving(false);
        return setError("The PDF could not be uploaded. Please try again.");
      }
      path = newPath;
      values.web_impact_report_url = supabase.storage.from(BUCKET).getPublicUrl(newPath).data.publicUrl;
    } else if (removePdf) {
      values.web_impact_report_url = "";
    }

    // 2. Save every setting (one row each in site_content)
    const now = new Date().toISOString();
    const rows = [
      ...Object.entries(values).map(([key, value]) => ({ key, value, updated_at: now })),
      { key: IMPACT_PATH_KEY, value: path ?? "", updated_at: now },
    ];
    const { error: saveErr } = await supabase.from("site_content").upsert(rows);
    if (saveErr) {
      setSaving(false);
      return setError("Could not save. Please try again.");
    }

    // 3. Tidy up: delete the old PDF if it was replaced or removed
    if (currentPath && currentPath !== path) {
      await supabase.storage.from(BUCKET).remove([currentPath]);
    }

    setSaving(false);
    setRemovePdf(false);
    event.target.reset();
    setMessage("Saved. The site now uses these settings.");
    router.refresh();
  }

  const fileName = currentPath ? currentPath.split("/").pop().replace(/^\d+-/, "") : "";

  return (
    <form onSubmit={handleSubmit} className="card edit-card settings-form" noValidate>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {message && <div className="alert alert-success" role="status">{message}</div>}

      <h2>Links</h2>
      {SETTINGS.map((s) => (
        <div key={s.key}>
          <label htmlFor={s.key}>{s.label}</label>
          <input id={s.key} name={s.key} type="url" defaultValue={initial[s.key]} placeholder="https://…" />
          <p className="muted small settings-hint">{s.hint}</p>
        </div>
      ))}

      <h2>Impact report PDF</h2>
      {currentPath && !removePdf ? (
        <p className="settings-file">
          📄 <a href={initial.web_impact_report_url} target="_blank" rel="noopener noreferrer">{fileName}</a>
          <button type="button" className="link-button" onClick={() => setRemovePdf(true)}>Remove</button>
        </p>
      ) : currentPath ? (
        <p className="settings-file muted">
          The PDF will be removed when you save.{" "}
          <button type="button" className="link-button" onClick={() => setRemovePdf(false)}>Undo</button>
        </p>
      ) : null}
      <label htmlFor="impact_pdf">{currentPath ? "Replace with a new PDF" : "Upload the PDF"}</label>
      <input id="impact_pdf" name="impact_pdf" type="file" accept="application/pdf" />
      <p className="muted small settings-hint">Uploading a PDF fills in the web link above for you.</p>

      <div className="form-actions">
        <button className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
      </div>
    </form>
  );
}