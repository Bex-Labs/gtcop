import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import RichText from "@/components/site/RichText";
import FeedbackBox from "@/components/site/FeedbackBox";
import {
  KIND_LABEL, PUBLICATION_KINDS, sectionOf, isSession, dateOf,
  todayISO, fmtDay, isId, formatSize, pdfUrl, imageUrl,
} from "@/lib/resources";

async function getItem(id) {
  if (!isId(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("news_events").select("*").eq("id", id).eq("status", "published").single();
  return data ? { item: data, supabase } : null;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const found = await getItem(id);
  return found ? { title: `${found.item.title} | GTCOP`, description: found.item.summary ?? undefined } : { title: "Not found" };
}

export default async function ResourceDetailPage({ params }) {
  const { id } = await params;
  const found = await getItem(id);
  if (!found) notFound();
  const { item: r, supabase } = found;

  const section = sectionOf(r.kind);
  const sectionHref = `/resources?show=${section.key}`;
  const crumb = (
    <p className="gt-crumb">
      <Link href="/">Home</Link> / <Link href="/resources">Resources</Link> / <Link href={sectionHref}>{section.label}</Link>
    </p>
  );
  const pdf = pdfUrl(supabase, r.report_path);
  const img = imageUrl(supabase, r.image_path);

  // ---------- Blog post or news ----------
  if (r.kind === "blog" || r.kind === "news") {
    return (
      <main>
        <section className="gt-pagehead">
          <div className="container gt-pagehead-inner rs-narrow">
            {crumb}
            <p className="gt-eyebrow-light">{KIND_LABEL[r.kind]} · {fmtDay(dateOf(r))}</p>
            <h1>{r.title}</h1>
            {r.author && <p className="gt-pagehead-intro">By {r.author}</p>}
          </div>
        </section>
        {img && <div className="container rs-narrow"><img src={img} alt="" className="rs-post-img" /></div>}
        <article className="gt-report">
          {r.summary && <p className="rs-lead">{r.summary}</p>}
          <RichText text={r.body} />
          {r.link_url && <p><a href={r.link_url} target="_blank" rel="noopener noreferrer">Read more ↗</a></p>}
          <div className="gt-report-foot">
            <Link href={sectionHref} className="gt-row-link">← All blog posts and news</Link>
          </div>
        </article>
      </main>
    );
  }

  // ---------- Publication ----------
  if (PUBLICATION_KINDS.includes(r.kind)) {
    return (
      <main>
        <section className="gt-pagehead">
          <div className="container gt-pagehead-inner">
            {crumb}
            <p className="gt-eyebrow-light">{KIND_LABEL[r.kind]} · {fmtDay(dateOf(r), { month: "long", year: "numeric" })}</p>
            <h1>{r.title}</h1>
            {r.summary && <p className="gt-pagehead-intro">{r.summary}</p>}
            {pdf && (
              <div className="gt-actions gt-pagehead-actions">
                <a href={pdf} className="btn gt-btn-white" target="_blank" rel="noopener noreferrer" download>
                  Download PDF{r.report_size ? ` (${formatSize(r.report_size)})` : ""}
                </a>
              </div>
            )}
          </div>
        </section>
        <div className="container gt-section rs-pub">
          {img && <img src={img} alt={`Cover of ${r.title}`} className="rs-pub-cover" />}
          <div className="gt-report rs-pub-text">
            {r.body ? <RichText text={r.body} /> : <p className="muted">Download the PDF to read the full {KIND_LABEL[r.kind].toLowerCase()}.</p>}
            {r.link_url && <p><a href={r.link_url} target="_blank" rel="noopener noreferrer">More information ↗</a></p>}
            <div className="gt-report-foot">
              <Link href={sectionHref} className="gt-row-link">← All reports and publications</Link>
              {pdf && <a href={pdf} className="btn btn-primary" target="_blank" rel="noopener noreferrer" download>Download PDF</a>}
            </div>
          </div>
        </div>
        {/* The two feedback questions (answers go to Admin → Feedback) */}
        <div className="container fb-wrap">
          <FeedbackBox itemId={r.id} noun={KIND_LABEL[r.kind].toLowerCase()} />
        </div>
      </main>
    );
  }

  // ---------- Webinar or event ----------
  const upcoming = r.event_date >= todayISO();
  const speakers = (r.speakers ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
  const hasReport = r.report_body || pdf;
  const name = KIND_LABEL[r.kind].toLowerCase();

  return (
    <main>
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          {crumb}
          <p className="gt-eyebrow-light">{KIND_LABEL[r.kind]}{upcoming ? " · Upcoming" : ""} · {fmtDay(r.event_date)}</p>
          <h1>{r.title}</h1>
          <p className="gt-pagehead-intro">{[r.event_time, r.location].filter(Boolean).join(" · ")}</p>
          {upcoming && r.link_url && (
            <div className="gt-actions gt-pagehead-actions">
              <a href={r.link_url} target="_blank" rel="noopener noreferrer" className="btn gt-btn-white">Register ↗</a>
            </div>
          )}
        </div>
      </section>

      <div className="container gt-section gt-evdetail">
        <div className="gt-evdetail-main">
          {(r.body || r.summary) && (
            <div className="gt-evabout rs-summary">
              <p className="eyebrow">{upcoming ? `About this ${name}` : "Summary"}</p>
              {r.body ? <RichText text={r.body} /> : <p>{r.summary}</p>}
            </div>
          )}

          {(hasReport || r.recording_url) && (
            <div className="gt-evboxes">
              {hasReport && (
                <div className="card gt-evbox">
                  <span className="gt-evbox-icon" aria-hidden="true">📄</span>
                  <p className="eyebrow">Report</p>
                  <h2>Full report</h2>
                  <p>The complete write-up{r.report_body && pdf ? ", on its own page or as a PDF" : ""}.</p>
                  <div className="gt-evbox-actions">
                    {r.report_body && <Link href={`/resources/${r.id}/report`} className="btn btn-primary">Read the report</Link>}
                    {pdf && (
                      <a href={pdf} className="btn btn-outline" target="_blank" rel="noopener noreferrer" download>
                        Download PDF{r.report_size ? ` (${formatSize(r.report_size)})` : ""}
                      </a>
                    )}
                  </div>
                </div>
              )}
              {r.recording_url && (
                <div className="card gt-evbox">
                  <span className="gt-evbox-icon" aria-hidden="true">▶</span>
                  <p className="eyebrow">Recording</p>
                  <h2>Watch the recording</h2>
                  <p>The full session. Opens in a new tab.</p>
                  <div className="gt-evbox-actions">
                    <a href={r.recording_url} className="btn btn-primary" target="_blank" rel="noopener noreferrer">Watch recording ↗</a>
                  </div>
                </div>
              )}
            </div>
          )}

          {!upcoming && !r.body && !hasReport && !r.recording_url && (
            <p className="muted">The summary and report for this {name} will be added soon.</p>
          )}

          {/* After it has taken place: the two feedback questions (answers go to Admin → Feedback) */}
          {!upcoming && <FeedbackBox itemId={r.id} noun={name} />}
        </div>

        <aside className="gt-evdetail-side">
          <div className="card gt-evside">
            <p className="eyebrow">Details</p>
            <dl>
              <dt>Type</dt><dd>{KIND_LABEL[r.kind]}</dd>
              <dt>Date</dt><dd>{fmtDay(r.event_date)}</dd>
              {r.event_time && (<><dt>Time</dt><dd>{r.event_time}</dd></>)}
              {r.location && (<><dt>Where</dt><dd>{r.location}</dd></>)}
            </dl>
          </div>
          {speakers.length > 0 && (
            <div className="card gt-evside">
              <p className="eyebrow">Speakers</p>
              <ul className="gt-speakers">{speakers.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          )}
          <Link href={sectionHref} className="gt-row-link">← All {section.label.toLowerCase()}</Link>
        </aside>
      </div>
    </main>
  );
}