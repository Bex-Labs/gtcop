import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { todayISO, fmtDay, MONTHS } from "@/lib/events";

export const metadata = {
  title: "Events & Webinars | GTCOP",
  description: "GTCOP community events, and webinars with their reports and recordings.",
};

const TABS = [
  { key: "events", kind: "event", label: "Events", heading: "Community events",
    desc: "Community calls, workshops and in-person meetings. Newest first." },
  { key: "webinars", kind: "webinar", label: "Webinars", heading: "GTCOP webinars",
    desc: "Online sessions. Each one has a report, and a recording when one is available. Newest first." },
];

export default async function EventsPage({ searchParams }) {
  const { show = "events", year = "", month = "" } = await searchParams;
  const tab = TABS.find((t) => t.key === show) ?? TABS[0];
  const supabase = await createClient();

  const { data } = await supabase
    .from("news_events")
    .select("id, kind, title, summary, event_date, event_time, location, link_url, report_path, report_body, recording_url")
    .eq("status", "published")
    .in("kind", ["event", "webinar"])
    .not("event_date", "is", null)
    .order("event_date", { ascending: false });

  const all = data ?? [];
  const counts = Object.fromEntries(TABS.map((t) => [t.key, all.filter((i) => i.kind === t.kind).length]));
  const inTab = all.filter((i) => i.kind === tab.kind);

  // This tab's own date filter: a year, a month, or both
  const years = [...new Set(inTab.map((i) => i.event_date.slice(0, 4)))];
  const shown = inTab.filter(
    (i) => (!year || i.event_date.startsWith(year)) && (!month || i.event_date.slice(5, 7) === month)
  );
  const today = todayISO();
  const filterText = [month && MONTHS[Number(month) - 1], year].filter(Boolean).join(" ") || "all dates";
  const noun = tab.key; // "events" or "webinars"

  return (
    <main>
      {/* EW-01 Page header with the two tabs */}
      <section className="gt-pagehead gt-pagehead-tabs">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb"><Link href="/">Home</Link> / Events &amp; Webinars</p>
          <p className="gt-eyebrow-light">Events &amp; Webinars</p>
          <h1>Learn together, live and online</h1>
          <p className="gt-pagehead-intro">
            GTCOP webinars, with their reports and recordings, and the community events we hold across the region.
          </p>
          <nav className="gt-bigtabs" aria-label="Events or webinars">
            {TABS.map((t) => (
              <Link key={t.key} href={t.key === "events" ? "/events" : `/events?show=${t.key}`}
                className={t.key === tab.key ? "is-current" : undefined}
                aria-current={t.key === tab.key ? "page" : undefined}>
                {t.label} ({counts[t.key]})
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <div className="container">
        {/* EW-02 This tab's own date filter (a normal form, so the address can be shared) */}
        <form className="gt-datefilter" aria-label={`Filter ${noun} by date`}>
          <p className="gt-datefilter-title">Filter {noun} by date</p>
          <input type="hidden" name="show" value={tab.key} />
          <div>
            <label htmlFor="year">Year</label>
            <select id="year" name="year" defaultValue={year}>
              <option value="">All years</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="month">Month</label>
            <select id="month" name="month" defaultValue={month}>
              <option value="">All months</option>
              {MONTHS.map((m, i) => (
                <option key={m} value={String(i + 1).padStart(2, "0")}>{m}</option>
              ))}
            </select>
          </div>
          <div className="gt-datefilter-actions">
            <button className="btn btn-primary">Show</button>
            {(year || month) && (
              <Link href={tab.key === "events" ? "/events" : `/events?show=${tab.key}`}>Clear</Link>
            )}
          </div>
          <p className="gt-datefilter-count" role="status">
            Showing <strong>{shown.length} {shown.length === 1 ? noun.slice(0, -1) : noun}</strong>, {filterText}
          </p>
        </form>

        {/* EW-03 The list for this tab */}
        <section className="gt-evsection" aria-labelledby="ev-h">
          <div className="gt-evsection-head">
            <p className="eyebrow">{tab.label}</p>
            <h2 id="ev-h">{tab.heading} <span>({shown.length})</span></h2>
            <p>{tab.desc}</p>
          </div>

          {shown.length === 0 ? (
            <p className="gt-evempty">
              No {noun} {year || month ? `in ${filterText}` : "yet"}.
              {(year || month) && <> <Link href={tab.key === "events" ? "/events" : `/events?show=${tab.key}`}>Show all {noun}</Link>.</>}
            </p>
          ) : (
            <ul className="gt-evlist">
              {shown.map((e) => {
                const upcoming = e.event_date >= today;
                const hasReport = e.report_body || e.report_path;
                return (
                  <li key={e.id}>
                    <Link href={`/events/${e.id}`} className="gt-evrow">
                      <span className={`gt-evdate ${upcoming ? "is-upcoming" : ""}`} aria-hidden="true">
                        <strong>{fmtDay(e.event_date, { day: "numeric" })}</strong>
                        <span>{fmtDay(e.event_date, { month: "short" })}</span>
                        <span className="gt-evdate-year">{e.event_date.slice(0, 4)}</span>
                      </span>
                      <span className="gt-evtext">
                        <span className={`gt-evkind gt-evkind-${e.kind}`}>{e.kind === "webinar" ? "Webinar" : "Event"}</span>
                        <strong>{e.title}</strong>
                        <span className="gt-evmeta">
                          {[fmtDay(e.event_date), e.event_time, e.location].filter(Boolean).join(" · ")}
                        </span>
                        {(upcoming || hasReport || e.recording_url) && (
                          <span className="gt-evbadges">
                            {upcoming && <span className="gt-evbadge gt-evbadge-up">Upcoming</span>}
                            {hasReport && <span className="gt-evbadge">📄 Report</span>}
                            {e.recording_url && <span className="gt-evbadge gt-evbadge-rec">▶ Recording</span>}
                          </span>
                        )}
                      </span>
                      <span className="gt-evgo">{upcoming && e.link_url ? "Register →" : "View →"}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}