import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { todayISO, fmtDay, isId } from "@/lib/events";

async function getItem(id) {
  if (!isId(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("news_events")
    .select("*")
    .eq("id", id)
    .eq("status", "published")
    .in("kind", ["event", "webinar"])
    .single();
  return data ? { item: data, supabase } : null;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const found = await getItem(id);
  return found
    ? { title: `${found.item.title} | GTCOP`, description: found.item.summary ?? undefined }
    : { title: "Not found" };
}

const formatSize = (b) => (!b ? "" : b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);

export default async function EventDetailPage({ params }) {
  const { id } = await params;
  const found = await getItem(id);
  if (!found) notFound();
  const { item: e, supabase } = found;

  const isWebinar = e.kind === "webinar";
  const kindName = isWebinar ? "Webinar" : "Event";
  const upcoming = e.event_date >= todayISO();
  const backHref = isWebinar ? "/events?show=webinars" : "/events";
  const speakers = (e.speakers ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
  const pdfUrl = e.report_path ? supabase.storage.from("event-reports").getPublicUrl(e.report_path).data.publicUrl : null;
  const hasReport = e.report_body || pdfUrl;

  return (
    <main>
      {/* EW-04 Header */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb">
            <Link href="/">Home</Link> / <Link href={backHref}>Events &amp; Webinars</Link> / {e.title}
          </p>
          <p className="gt-eyebrow-light">{kindName}{upcoming ? " · Upcoming" : ""}</p>
          <h1>{e.title}</h1>
          <p className="gt-pagehead-intro">
            {[fmtDay(e.event_date), e.event_time, e.location].filter(Boolean).join(" · ")}
          </p>
          {upcoming && e.link_url && (
            <div className="gt-actions gt-pagehead-actions">
              <a href={e.link_url} target="_blank" rel="noopener noreferrer" className="btn gt-btn-white">
                Register ↗
              </a>
            </div>
          )}
        </div>
      </section>

      <div className="container gt-section gt-evdetail">
        <div className="gt-evdetail-main">
          {(e.body || e.summary) && (
            <div className="gt-evabout">
              <p className="eyebrow">About this {kindName.toLowerCase()}</p>
              {(e.body || e.summary).split(/\n\s*\n/).map((p, i) => <p key={i}>{p.trim()}</p>)}
            </div>
          )}

          {/* Webinars: a Report box and, if there is one, a Recording box */}
          {isWebinar && (hasReport || e.recording_url) && (
            <div className="gt-evboxes">
              {hasReport && (
                <div className="card gt-evbox">
                  <span className="gt-evbox-icon" aria-hidden="true">📄</span>
                  <p className="eyebrow">Report</p>
                  <h2>Webinar report</h2>
                  <p>Key takeaways and a summary of the discussion.</p>
                  <div className="gt-evbox-actions">
                    {e.report_body && (
                      <Link href={`/events/${e.id}/report`} className="btn btn-primary">Read the report</Link>
                    )}
                    {pdfUrl && (
                      <a href={pdfUrl} className="btn btn-outline" target="_blank" rel="noopener noreferrer" download>
                        Download PDF{e.report_size ? ` (${formatSize(e.report_size)})` : ""}
                      </a>
                    )}
                  </div>
                </div>
              )}
              {e.recording_url && (
                <div className="card gt-evbox">
                  <span className="gt-evbox-icon" aria-hidden="true">▶</span>
                  <p className="eyebrow">Recording</p>
                  <h2>Watch the recording</h2>
                  <p>The full session. Opens in a new tab.</p>
                  <div className="gt-evbox-actions">
                    <a href={e.recording_url} className="btn btn-primary" target="_blank" rel="noopener noreferrer">
                      Watch recording ↗
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

          {isWebinar && !upcoming && !hasReport && !e.recording_url && (
            <p className="muted">The report for this webinar will be added soon.</p>
          )}
        </div>

        <aside className="gt-evdetail-side">
          <div className="card gt-evside">
            <p className="eyebrow">Details</p>
            <dl>
              <dt>Date</dt><dd>{fmtDay(e.event_date)}</dd>
              {e.event_time && (<><dt>Time</dt><dd>{e.event_time}</dd></>)}
              {e.location && (<><dt>Where</dt><dd>{e.location}</dd></>)}
            </dl>
          </div>
          {speakers.length > 0 && (
            <div className="card gt-evside">
              <p className="eyebrow">Speakers</p>
              <ul className="gt-speakers">
                {speakers.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          )}
          <Link href={backHref} className="gt-row-link">← All {isWebinar ? "webinars" : "events"}</Link>
        </aside>
      </div>
    </main>
  );
}