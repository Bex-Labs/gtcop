import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import RichText from "@/components/site/RichText";
import { KIND_LABEL, sectionOf, fmtDay, isId, pdfUrl } from "@/lib/resources";

async function getSession(id) {
  if (!isId(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("news_events")
    .select("id, kind, title, event_date, report_body, report_path, recording_url")
    .eq("id", id)
    .in("kind", ["webinar", "event"])
    .eq("status", "published")
    .single();
  return data?.report_body ? { r: data, supabase } : null;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const found = await getSession(id);
  return found ? { title: `Report: ${found.r.title} | GTCOP` } : { title: "Not found" };
}

// A webinar's or event's report, on its own reading page
export default async function ResourceReportPage({ params }) {
  const { id } = await params;
  const found = await getSession(id);
  if (!found) notFound();
  const { r, supabase } = found;
  const pdf = pdfUrl(supabase, r.report_path);
  const section = sectionOf(r.kind);

  return (
    <main>
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb">
            <Link href="/">Home</Link> / <Link href="/resources">Resources</Link> /{" "}
            <Link href={`/resources?show=${section.key}`}>{section.label}</Link> /{" "}
            <Link href={`/resources/${r.id}`}>{r.title}</Link> / Report
          </p>
          <p className="gt-eyebrow-light">{KIND_LABEL[r.kind]} report</p>
          <h1>{r.title}</h1>
          <p className="gt-pagehead-intro">Held on {fmtDay(r.event_date)}</p>
          {(pdf || r.recording_url) && (
            <div className="gt-actions gt-pagehead-actions">
              {pdf && <a href={pdf} className="btn gt-btn-white" target="_blank" rel="noopener noreferrer" download>Download PDF</a>}
              {r.recording_url && <a href={r.recording_url} className="btn gt-btn-white" target="_blank" rel="noopener noreferrer">Watch recording ↗</a>}
            </div>
          )}
        </div>
      </section>

      <article className="gt-report">
        <RichText text={r.report_body} />
        <div className="gt-report-foot">
          <Link href={`/resources/${r.id}`} className="gt-row-link">← Back to the {KIND_LABEL[r.kind].toLowerCase()}</Link>
          {pdf && <a href={pdf} className="btn btn-primary" target="_blank" rel="noopener noreferrer" download>Download PDF</a>}
        </div>
      </article>
    </main>
  );
}