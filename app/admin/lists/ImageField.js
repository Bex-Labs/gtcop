"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "site-files";
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
const MAX_MB = 5;

// A picture box for Admin → Lists (e.g. partner logos).
// The picture is uploaded straight to storage when chosen; its web address goes into a hidden box
// that is saved with the rest of the form when you press Save.
export default function ImageField({ name, label, folder = "images", initial = "" }) {
  const [url, setUrl] = useState(initial);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const id = `f-${name}`;

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!TYPES.includes(file.type)) return setStatus("Please choose a PNG, JPG, WebP or SVG picture.");
    if (file.size > MAX_MB * 1024 * 1024) return setStatus(`The picture is too big (the limit is ${MAX_MB} MB).`);

    setBusy(true);
    setStatus("Uploading…");
    const supabase = createClient();
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
    const path = `${folder}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type });
    setBusy(false);
    event.target.value = "";

    if (error) return setStatus("The picture could not be uploaded. Please try again.");
    setUrl(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
    setStatus("Uploaded. Press Save to keep it.");
  }

  return (
    <div className="image-field">
      <label htmlFor={id}>{label}</label>
      <input type="hidden" name={name} value={url} />

      {url ? (
        <div className="image-field-preview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="" />
          <button
            type="button"
            className="link-button"
            onClick={() => {
              setUrl("");
              setStatus("Removed. Press Save to keep this change.");
            }}
          >
            Remove
          </button>
        </div>
      ) : (
        <p className="muted small image-field-none">No picture yet. The name shows instead.</p>
      )}

      <input id={id} type="file" accept={TYPES.join(",")} onChange={handleFile} disabled={busy} />
      <p className="muted small lists-hint" role="status">
        {status || "PNG, SVG, JPG or WebP, up to 5 MB. A logo on a white or clear background looks best."}
      </p>
    </div>
  );
}