import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fmtDay, isId } from "@/lib/events";

async function getWebinar(id) {
  if (!isId(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("news_events")
    .select("id, title, event_date, report_body, report_path, recording_url")
    .eq("id", id)
    .eq("kind", "webinar")
    .eq("status", "published")
    .single();
  return data?.report_body ? { w: data, supabase } : null;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const found = await getWebinar(id);
  return found ? { title: `Report: ${found.w.title} | GTCOP` } : { title: "Not found" };
}

// Turns the admin's report text into headings, bullet lists and paragraphs.
// "## " starts a heading, "- " a bullet point, and a blank line separates paragraphs.
function ReportText({ text }) {
  const blocks = text.replace(/\r/g, "").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return blocks.map((block, i) => {
    const lines = block.split("\n");
    if (lines.every((l) => /^[-*•]\s+/.test(l.trim()))) {
      return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.trim().replace(/^[-*•]\s+/, "")}</li>)}</ul>;
    }
    if (lines[0].startsWith("## ")) {
      const rest = lines.slice(1).join("\n").trim();
      return (
        <div key={i}>
          <h2>{lines[0].slice(3)}</h2>
          {rest && <p>{rest}</p>}
        </div>
      );
    }
    return <p key={i}>{block}</p>;
  });
}

export default async function WebinarReportPage({ params }) {
  const { id } = await params;
  const found = await getWebinar(id);
  if (!found) notFound();
  const { w, supabase } = found;
  const pdfUrl = w.report_path ? supabase.storage.from("event-reports").getPublicUrl(w.report_path).data.publicUrl : null;

  return (
    <main>
      {/* EW-05 Report on its own page */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb">
            <Link href="/">Home</Link> / <Link href="/events?show=webinars">Events &amp; Webinars</Link> /{" "}
            <Link href={`/events/${w.id}`}>{w.title}</Link> / Report
          </p>
          <p className="gt-eyebrow-light">Webinar report</p>
          <h1>{w.title}</h1>
          <p className="gt-pagehead-intro">Webinar held on {fmtDay(w.event_date)}</p>
          {(pdfUrl || w.recording_url) && (
            <div className="gt-actions gt-pagehead-actions">
              {pdfUrl && <a href={pdfUrl} className="btn gt-btn-white" target="_blank" rel="noopener noreferrer" download>Download PDF</a>}
              {w.recording_url && <a href={w.recording_url} className="btn gt-btn-white" target="_blank" rel="noopener noreferrer">Watch recording ↗</a>}
            </div>
          )}
        </div>
      </section>

      <article className="gt-report">
        <ReportText text={w.report_body} />
        <div className="gt-report-foot">
          <Link href={`/events/${w.id}`} className="gt-row-link">← Back to the webinar</Link>
          {pdfUrl && <a href={pdfUrl} className="btn btn-primary" target="_blank" rel="noopener noreferrer" download>Download PDF</a>}
        </div>
      </article>
    </main>
  );
}