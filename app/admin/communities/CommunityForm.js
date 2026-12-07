"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const STATUSES = ["Operational", "Initiated", "In preparation", "Proposed", "Service support"];
const isLink = (v) => /^https?:\/\//i.test(v);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// "Côte d'Ivoire" -> "cote-divoire"
const toSlug = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function CommunityForm({ initial }) {
  const router = useRouter();
  const intentRef = useRef("publish");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const val = (name) => (form.get(name) ?? "").toString().trim();

    const name = val("name");
    const year = val("since_year");
    const iso = val("iso_code").toUpperCase();
    const link = val("meeting_link");
    const email = val("contact_email");
    const order = val("sort_order");

    // Check before saving
    if (!name) return setError("Enter the country name.");
    if (year && !/^\d{4}$/.test(year)) return setError("The year must be four digits, e.g. 2025.");
    if (iso && !/^[A-Z]{2}$/.test(iso)) return setError("The regulatory mapping code must be two letters, e.g. MW.");
    if (link && !isLink(link)) return setError("The meeting link must start with https://");
    if (email && !EMAIL.test(email)) return setError("Enter a valid contact email.");
    if (order && !/^\d+$/.test(order)) return setError("Display order must be a whole number.");

    setSaving(true);
    const supabase = createClient();
    const row = {
      name,
      slug: initial?.slug ?? toSlug(name),
      iso_code: iso || null,
      status: val("status"),
      since_year: year ? Number(year) : null,
      summary: val("summary") || null,
      description: val("description") || null,
      focus: val("focus") || null,
      convenors: val("convenors") || null,
      next_meeting: val("next_meeting") || null,
      meeting_link: link || null,
      contact_name: val("contact_name") || null,
      contact_email: email || null,
      milestones: val("milestones") || null,
      sort_order: order ? Number(order) : 100,
      is_published: intentRef.current === "publish",
      updated_at: new Date().toISOString(),
    };

    const { error: saveError } = initial
      ? await supabase.from("country_communities").update(row).eq("id", initial.id)
      : await supabase.from("country_communities").insert(row);

    if (saveError) {
      setSaving(false);
      return setError(
        saveError.code === "23505" ? "A country with this name already exists." : "Could not save. Please try again."
      );
    }
    router.push(`/admin/communities?saved=${row.is_published ? "published" : "hidden"}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="card edit-card" noValidate>
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <fieldset className="admin-fieldset">
        <legend>The country</legend>
        <label htmlFor="name">Country name *</label>
        <input id="name" name="name" defaultValue={initial?.name ?? ""} />
        {initial && <p className="muted small">Page address: /communities/{initial.slug} (stays the same if you rename).</p>}

        <label htmlFor="status">Status *</label>
        <select id="status" name="status" defaultValue={initial?.status ?? "In preparation"}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>

        <label htmlFor="since_year">Year (optional)</label>
        <input id="since_year" name="since_year" inputMode="numeric" placeholder="e.g. 2025" defaultValue={initial?.since_year ?? ""} />
        <p className="muted small">Shown with the status, e.g. &ldquo;Operational · 2025&rdquo;.</p>

        <label htmlFor="iso_code">Regulatory mapping code (optional)</label>
        <input id="iso_code" name="iso_code" maxLength={2} placeholder="e.g. MW" defaultValue={initial?.iso_code ?? ""} />
        <p className="muted small">The country&apos;s two-letter code. It makes the &ldquo;See regulatory mapping&rdquo; button work. Leave empty to hide that button.</p>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>What people read</legend>
        <label htmlFor="summary">Card summary</label>
        <textarea id="summary" name="summary" rows={3} defaultValue={initial?.summary ?? ""} />
        <p className="muted small">Two or three lines, shown on the main Country communities page.</p>

        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" rows={6} defaultValue={initial?.description ?? ""} />
        <p className="muted small">The longer text at the top of the country&apos;s own page. Leave a blank line between paragraphs.</p>

        <label htmlFor="focus">Focus</label>
        <input id="focus" name="focus" placeholder="e.g. policy and coordination" defaultValue={initial?.focus ?? ""} />

        <label htmlFor="milestones">Milestones</label>
        <textarea id="milestones" name="milestones" rows={4}
          placeholder={"One per line: date | what happened\n2024 | Initial workshop in Lilongwe\nMar 2025 | First quarterly meeting"}
          defaultValue={initial?.milestones ?? ""} />
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Meetings and contact</legend>
        <label htmlFor="convenors">Convenors</label>
        <textarea id="convenors" name="convenors" rows={2} placeholder="Who chairs it, and who acts as secretariat" defaultValue={initial?.convenors ?? ""} />

        <label htmlFor="next_meeting">Next meeting</label>
        <input id="next_meeting" name="next_meeting" placeholder="e.g. 15 January 2027 · Fortnightly virtual sessions" defaultValue={initial?.next_meeting ?? ""} />

        <label htmlFor="meeting_link">Meeting or registration link (optional)</label>
        <input id="meeting_link" name="meeting_link" type="url" placeholder="https://" defaultValue={initial?.meeting_link ?? ""} />

        <label htmlFor="contact_name">Country coordinator</label>
        <input id="contact_name" name="contact_name" placeholder="Name and role" defaultValue={initial?.contact_name ?? ""} />

        <label htmlFor="contact_email">Coordinator email (optional)</label>
        <input id="contact_email" name="contact_email" type="email" defaultValue={initial?.contact_email ?? ""} />
        <p className="muted small">Shown on the public page. Only add an address the coordinator is happy to share.</p>
      </fieldset>

      <label htmlFor="sort_order">Display order</label>
      <input id="sort_order" name="sort_order" inputMode="numeric" defaultValue={initial?.sort_order ?? 100} />
      <p className="muted small">Lower numbers come first (1, 2, 3…).</p>

      <div className="form-actions">
        <Link href="/admin/communities" className="btn btn-outline">Cancel</Link>
        <button type="submit" className="btn btn-outline" disabled={saving} onClick={() => (intentRef.current = "hide")}>
          Save as hidden
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving} onClick={() => (intentRef.current = "publish")}>
          {saving ? "Saving…" : "Save and publish"}
        </button>
      </div>
    </form>
  );
}