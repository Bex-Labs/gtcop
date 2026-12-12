import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  SECTIONS, KIND_LABEL, PUBLICATION_KINDS, sectionOf, isSession, dateOf,
  todayISO, fmtDay, MONTHS, formatSize, pdfUrl, imageUrl,
} from "@/lib/resources";

export const metadata = {
  title: "Resources | GTCOP",
  description: "GTCOP reports and publications, past webinars and events with their reports and recordings, and the GTCOP blog.",
};

const FIELDS =
  "id, kind, title, summary, body, event_date, event_time, location, link_url, report_path, report_size, report_body, recording_url, image_path, is_featured, published_at";

// Address for the page with some settings changed (keeps the others)
function hrefWith(current, changes) {
  const p = new URLSearchParams(Object.entries({ ...current, ...changes }).filter(([, v]) => v));
  const s = p.toString();
  return s ? `/resources?${s}` : "/resources";
}

export default async function ResourcesPage({ searchParams }) {
  const sp = await searchParams;
  const show = SECTIONS.some((s) => s.key === sp.show) ? sp.show : "all";
  const { type = "", q = "", year = "", month = "" } = sp;
  const supabase = await createClient();

  const { data } = await supabase.from("news_events").select(FIELDS).eq("status", "published");
  const all = (data ?? []).sort((a, b) => dateOf(b).localeCompare(dateOf(a))); // newest first
  const today = todayISO();
  const section = SECTIONS.find((s) => s.key === show);
  const inSection = section ? all.filter((i) => section.kinds.includes(i.kind)) : all;
  const sessionView = show === "webinars" || show === "events";

  // Type buttons for this view
  const typeKinds =
    show === "all" ? [...PUBLICATION_KINDS, "webinar", "event", "blog", "news"] : show === "publications" || show === "posts" ? section.kinds : [];
  const typeOptions = typeKinds.filter((k) => inSection.some((i) => i.kind === k));

  // Search, type, year and month
  const term = q.trim().toLowerCase();
  const filtered = inSection.filter((i) => {
    const d = dateOf(i);
    return (
      (!type || i.kind === type) &&
      (!year || d.startsWith(year)) &&
      (!month || d.slice(5, 7) === month) &&
      (!term || `${i.title} ${i.summary ?? ""}`.toLowerCase().includes(term))
    );
  });
  // Years in the Year list: every year since GTCOP began (2023) up to next year,
  // plus any older year an item is dated in. Newest first.
  const thisYear = Number(today.slice(0, 4));
  const yearSet = new Set(inSection.map((i) => dateOf(i).slice(0, 4)).filter(Boolean));
  for (let y = 2023; y <= thisYear + 1; y++) yearSet.add(String(y));
  const years = [...yearSet].sort((a, b) => b.localeCompare(a));
  const anyFilter = type || q || year || month;
  const current = { show: show === "all" ? "" : show, type, q, year, month };

  // Coming up: the next webinars or events (not affected by the filters)
  const upcomingAll = all
    .filter((i) => isSession(i.kind) && i.event_date >= today)
    .sort((a, b) => a.event_date.localeCompare(b.event_date));
  const upcoming = sessionView ? upcomingAll.filter((i) => section.kinds.includes(i.kind)) : upcomingAll;

  // On the Webinars and Events views, the list below "Coming up" is past ones only
  const list = sessionView ? filtered.filter((i) => i.event_date < today) : filtered;

  const featured = (show === "all" || show === "publications") && !anyFilter ? all.find((i) => i.is_featured && PUBLICATION_KINDS.includes(i.kind)) : null;
  const countOf = (s) => all.filter((i) => s.kinds.includes(i.kind)).length;

  // The filter form (search box only on section pages; on the main page it sits in the header)
  const filterForm = (
    <form className="rs-filter" role="search" aria-label="Filter resources">
      {current.show && <input type="hidden" name="show" value={current.show} />}
      {type && <input type="hidden" name="type" value={type} />}
      {section ? (
        <div className="rs-filter-search">
          <label htmlFor="q">Search {section.label.toLowerCase()}</label>
          <input id="q" name="q" type="search" defaultValue={q} placeholder={`Search ${section.label.toLowerCase()}`} />
        </div>
      ) : (
        q && <input type="hidden" name="q" value={q} />
      )}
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
          {MONTHS.map((m, i) => <option key={m} value={String(i + 1).padStart(2, "0")}>{m}</option>)}
        </select>
      </div>
      <div className="rs-filter-actions">
        <button className="btn btn-primary">Show</button>
        {anyFilter && <Link href={hrefWith({}, { show: current.show })}>Clear</Link>}
      </div>
      {typeOptions.length > 1 && (
        <nav className="rs-types" aria-label="Type">
          <Link href={hrefWith(current, { type: "" })} className={!type ? "is-current" : undefined}>All</Link>
          {typeOptions.map((k) => (
            <Link key={k} href={hrefWith(current, { type: k })} className={type === k ? "is-current" : undefined}>
              {KIND_LABEL[k]}
            </Link>
          ))}
        </nav>
      )}
    </form>
  );

  const results = (
    <>
      <p className="rs-count" role="status">
        {list.length} {list.length === 1 ? "item" : "items"}
        {(year || month) && <>, {[month && MONTHS[Number(month) - 1], year].filter(Boolean).join(" ")}</>}
        {q && <> matching &ldquo;{q}&rdquo;</>}
      </p>
      {list.length === 0 ? (
        <p className="rs-empty">
          Nothing here yet{anyFilter ? " for these filters" : ""}.
          {anyFilter && <> <Link href={hrefWith({}, { show: current.show })}>Clear the filters</Link>.</>}
        </p>
      ) : show === "posts" ? (
        <div className="rs-cards">
          {list.map((i) => <PostCard key={i.id} item={i} supabase={supabase} />)}
        </div>
      ) : sessionView ? (
        groupByMonth(list).map(([label, items]) => (
          <div key={label}>
            <h3 className="rs-month">{label}</h3>
            <ul className="rs-list">
              {items.map((i) => <SessionRow key={i.id} item={i} today={today} supabase={supabase} />)}
            </ul>
          </div>
        ))
      ) : (
        <ul className="rs-list">
          {list.map((i) => <ItemRow key={i.id} item={i} today={today} supabase={supabase} />)}
        </ul>
      )}
    </>
  );

  // ---------- A section page (Reports, Webinars, Events, Blog): straight to its filters and list ----------
  if (section) {
    return (
      <main>
        <section className="gt-pagehead rs-head-compact">
          <div className="container gt-pagehead-inner">
            <p className="gt-crumb"><Link href="/">Home</Link> / <Link href="/resources">Resources</Link> / {section.label}</p>
            <h1>{section.label}</h1>
            {/* Switch between the four kinds of resource */}
            <nav className="gt-bigtabs" aria-label="Resources">
              <Link href="/resources">All resources</Link>
              {SECTIONS.map((s) => (
                <Link key={s.key} href={`/resources?show=${s.key}`}
                  className={s.key === show ? "is-current" : undefined}
                  aria-current={s.key === show ? "page" : undefined}>
                  {s.label} ({countOf(s)})
                </Link>
              ))}
            </nav>
          </div>
        </section>

        <div className="container rs-section-body">
          {filterForm}

          {/* Webinars and Events: what's coming up first, then past ones */}
          {sessionView && upcoming.length > 0 && !anyFilter && (
            <section className="rs-block" aria-labelledby="up-h">
              <h2 id="up-h" className="rs-h2">Coming up</h2>
              <ul className="rs-list">
                {upcoming.map((i) => <SessionRow key={i.id} item={i} today={today} supabase={supabase} />)}
              </ul>
              <h2 className="rs-h2 rs-h2-past">Past {section.label.toLowerCase()}</h2>
            </section>
          )}

          <section className="rs-results">{results}</section>
        </div>
      </main>
    );
  }

  // ---------- The main Resources page ----------
  return (
    <main>
      {/* R-01 Header, with one search box for everything */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb"><Link href="/">Home</Link> / Resources</p>
          <p className="gt-eyebrow-light">Resource library</p>
          <h1>Evidence, tools and stories from the field</h1>
          <p className="gt-pagehead-intro">
            Reports, fact sheets, research and case studies from GTCOP and its country communities, plus past webinars and
            events with their reports and recordings, and our blog.
          </p>
          <form action="/resources" role="search" className="gt-libsearch">
            <label htmlFor="hub-q" className="visually-hidden">Search all resources</label>
            <input id="hub-q" name="q" type="search" defaultValue={q} placeholder="Search all resources" />
            <button className="btn gt-btn-white">Search</button>
          </form>
        </div>
      </section>

      <div className="container">
        {/* R-02 What are you looking for? (only on the main page, and not while searching) */}
        {!anyFilter && (
          <section className="rs-choose" aria-label="Choose a type of resource">
            <p className="eyebrow">What are you looking for?</p>
            <div className="rs-choices">
              {SECTIONS.map((s) => (
                <Link key={s.key} href={`/resources?show=${s.key}`} className="rs-choice">
                  <span className="rs-choice-icon" aria-hidden="true">{s.icon}</span>
                  <strong>{s.label} <span>({countOf(s)})</span></strong>
                  <span className="rs-choice-desc">{s.desc}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* R-03 Featured publication */}
        {featured && <Featured item={featured} supabase={supabase} />}

        {/* R-04 Coming up */}
        {upcoming.length > 0 && !anyFilter && (
          <p className="rs-comingup">
            <strong>Coming up</strong>
            <span>{KIND_LABEL[upcoming[0].kind]} · {fmtDay(upcoming[0].event_date, { day: "numeric", month: "short", year: "numeric" })} · {upcoming[0].title}</span>
            <Link href={`/resources/${upcoming[0].id}`}>Details →</Link>
            {upcoming[0].link_url && <a href={upcoming[0].link_url} target="_blank" rel="noopener noreferrer">Register ↗</a>}
          </p>
        )}

        {/* R-05 Everything, newest first, with year / month / type */}
        <section className="rs-block" aria-labelledby="latest-h">
          <h2 id="latest-h" className="rs-h2">{q ? "Search results" : "Latest resources"}</h2>
          {filterForm}
          {results}
        </section>
      </div>
    </main>
  );
}

function groupByMonth(items) {
  const groups = new Map();
  for (const i of items) {
    const label = fmtDay(i.event_date, { month: "long", year: "numeric" });
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(i);
  }
  return [...groups.entries()];
}

// The links each item offers, depending on what it has
function Actions({ item, today, supabase }) {
  const pdf = pdfUrl(supabase, item.report_path);
  const links = [];
  if (isSession(item.kind)) {
    if (item.event_date >= today && item.link_url) links.push(<a key="r" href={item.link_url} target="_blank" rel="noopener noreferrer">Register ↗</a>);
    if (item.body) links.push(<Link key="s" href={`/resources/${item.id}`}>Summary</Link>);
    if (item.report_body) links.push(<Link key="rp" href={`/resources/${item.id}/report`}>Report</Link>);
    else if (pdf) links.push(<a key="rp" href={pdf} target="_blank" rel="noopener noreferrer">Report (PDF)</a>);
    if (item.recording_url) links.push(<a key="rec" href={item.recording_url} target="_blank" rel="noopener noreferrer">Recording ↗</a>);
    if (!links.length) links.push(<Link key="v" href={`/resources/${item.id}`}>Details</Link>);
  } else if (PUBLICATION_KINDS.includes(item.kind)) {
    links.push(pdf
      ? <a key="d" href={pdf} target="_blank" rel="noopener noreferrer" download>Download{item.report_size ? ` (${formatSize(item.report_size)})` : ""}</a>
      : <Link key="v" href={`/resources/${item.id}`}>View</Link>);
  } else {
    links.push(<Link key="read" href={`/resources/${item.id}`}>Read</Link>);
  }
  return <span className="rs-actions">{links}</span>;
}

function ItemRow({ item, today, supabase }) {
  const d = dateOf(item);
  return (
    <li className="rs-row">
      <span className={`rs-tag rs-tag-${sectionOf(item.kind)?.key}`}>{KIND_LABEL[item.kind]}</span>
      <Link href={`/resources/${item.id}`} className="rs-title">{item.title}</Link>
      <span className="rs-date">
        {isSession(item.kind) || item.kind === "blog" || item.kind === "news"
          ? fmtDay(d, { day: "numeric", month: "short", year: "numeric" })
          : d.slice(0, 4)}
      </span>
      <Actions item={item} today={today} supabase={supabase} />
    </li>
  );
}

function SessionRow({ item, today, supabase }) {
  const upcoming = item.event_date >= today;
  return (
    <li className="rs-row">
      <span className={`gt-evdate ${upcoming ? "is-upcoming" : ""}`} aria-hidden="true">
        <strong>{fmtDay(item.event_date, { day: "numeric" })}</strong>
        <span>{fmtDay(item.event_date, { month: "short" })}</span>
      </span>
      <span className="rs-session-text">
        <Link href={`/resources/${item.id}`} className="rs-title">{item.title}</Link>
        <span className="rs-meta">{[fmtDay(item.event_date), item.event_time, item.location].filter(Boolean).join(" · ")}</span>
      </span>
      <Actions item={item} today={today} supabase={supabase} />
    </li>
  );
}

function PostCard({ item, supabase }) {
  const img = imageUrl(supabase, item.image_path);
  return (
    <Link href={`/resources/${item.id}`} className="rs-card">
      <span className="rs-card-img">
        {img ? <img src={img} alt="" loading="lazy" /> : <span aria-hidden="true">✍️</span>}
      </span>
      <span className="rs-card-body">
        <span className="rs-card-tag">{KIND_LABEL[item.kind]} · {fmtDay(dateOf(item), { day: "numeric", month: "short", year: "numeric" })}</span>
        <strong>{item.title}</strong>
        {item.summary && <span className="rs-card-text">{item.summary}</span>}
        <span className="rs-card-more">Read more →</span>
      </span>
    </Link>
  );
}

function Featured({ item, supabase }) {
  const pdf = pdfUrl(supabase, item.report_path);
  const cover = imageUrl(supabase, item.image_path);
  return (
    <section className="rs-featured" aria-label="Featured publication">
      {cover && <img src={cover} alt={`Cover of ${item.title}`} className="rs-featured-cover" />}
      <div className="rs-featured-text">
        <p className="gt-eyebrow-light">Featured · {KIND_LABEL[item.kind]} · {dateOf(item).slice(0, 4)}</p>
        <h2>{item.title}</h2>
        {item.summary && <p>{item.summary}</p>}
        <div className="gt-actions">
          {pdf && <a href={pdf} className="btn gt-btn-white" target="_blank" rel="noopener noreferrer" download>Download PDF</a>}
          <Link href={`/resources/${item.id}`} className="btn gt-btn-white rs-btn-ghost">Read summary</Link>
        </div>
      </div>
    </section>
  );
}