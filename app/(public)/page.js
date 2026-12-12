import Link from "next/link";
import DisplayTitle from "@/components/site/DisplayTitle";
import { createClient } from "@/lib/supabase/server";
import { KIND_LABEL, dateOf, fmtDay, todayISO } from "@/lib/resources";
import { statusClass, statusText } from "@/lib/communities";
import ConnectionDiagram from "@/components/site/ConnectionDiagram";
import ConnectionEmblem from "@/components/site/ConnectionEmblem";
import PartnerTiles from "@/components/site/PartnerTiles";
import { getPageText, getList, paragraphs } from "@/lib/site";

// The homepage gives a short summary of every menu.
// Words: Admin → Pages → Home. Numbers, What we do, Partners: Admin → Lists.
// Country communities, Resources and events fill in by themselves from the rest of Admin.
// The original wording is kept in lib/site.js and shows whenever a box is empty.

// "/resources" -> Next.js Link; "https://…" -> a normal link that opens the other website
function SmartLink({ href, className, children }) {
  if (/^https?:\/\//i.test(href)) {
    return <a href={href} className={className} target="_blank" rel="noopener noreferrer">{children}</a>;
  }
  return <Link href={href} className={className}>{children}</Link>;
}

const MONTH = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export default async function Home() {
  const supabase = await createClient();
  const today = todayISO();
  const sessionCols = "id, kind, title, event_date, event_time, location, summary";

  const [T, stats, ways, partners, also, ccRes, docsRes, latestRes, upcomingRes] = await Promise.all([
    getPageText(supabase, "home"),
    getList(supabase, "home_stats"),
    getList(supabase, "what_we_do"),
    getList(supabase, "partners"),
    getList(supabase, "also_working_with"),
    // Country communities (published), in the same order as their own page
    supabase
      .from("country_communities")
      .select("slug, name, status, since_year, summary")
      .eq("is_published", true)
      .order("sort_order")
      .order("name"),
    // Published regulatory documents from visible countries, to count them per country
    supabase
      .from("documents")
      .select("country_id, countries!inner(name, is_visible)")
      .eq("status", "published")
      .eq("countries.is_visible", true),
    // The 4 newest publications and posts (not webinars or events)
    supabase
      .from("news_events")
      .select("id, kind, title, event_date, published_at")
      .eq("status", "published")
      .not("kind", "in", "(webinar,event)")
      .order("published_at", { ascending: false })
      .limit(4),
    // The next 2 webinars or events
    supabase
      .from("news_events")
      .select(sessionCols)
      .eq("status", "published")
      .in("kind", ["webinar", "event"])
      .gte("event_date", today)
      .order("event_date", { ascending: true })
      .limit(2),
  ]);

  const communities = ccRes.data ?? [];
  const latest = latestRes.data ?? [];

  // Top six countries by number of documents (the chart in the Regulatory mapping band)
  const perCountry = {};
  for (const d of docsRes.data ?? []) {
    const name = d.countries?.name;
    if (name) perCountry[name] = (perCountry[name] ?? 0) + 1;
  }
  const topCountries = Object.entries(perCountry).sort((x, y) => y[1] - x[1]).slice(0, 6);
  const most = topCountries[0]?.[1] ?? 1;

  // Events: what's coming up; if nothing is, the 2 most recent past ones
  let events = upcomingRes.data ?? [];
  let showingPast = false;
  if (events.length === 0) {
    const { data: past } = await supabase
      .from("news_events")
      .select(sessionCols)
      .eq("status", "published")
      .in("kind", ["webinar", "event"])
      .lt("event_date", today)
      .order("event_date", { ascending: false })
      .limit(2);
    events = past ?? [];
    showingPast = true;
  }

  return (
    <main className="gt-home">
      {/* H-01 Hero */}
      <section className="gt-hero">
        <div className="container gt-hero-inner">
          <div className="gt-hero-text">
            <div className="gt-hero-label">
              <ConnectionEmblem />
              <p className="gt-eyebrow-light">{T.web_home_label}</p>
            </div>
            <DisplayTitle text={T.web_home_title} />
            <p className="gt-hero-intro">{T.web_home_intro}</p>
            <div className="gt-actions">
              <SmartLink href={T.web_home_btn1_link} className="btn btn-gold">{T.web_home_btn1_text}</SmartLink>
              <SmartLink href={T.web_home_btn2_link} className="btn gt-btn-outline">{T.web_home_btn2_text}</SmartLink>
            </div>
            <p className="gt-hero-note">{T.web_home_note}</p>
          </div>
          <div className="gt-hero-picture">
            <ConnectionDiagram />
          </div>
        </div>
      </section>

      {/* H-02 Who we are (About) */}
      <section id="who" className="container gt-section">
        <div className="gt-who">
          <div className="gt-who-intro">
            <p className="eyebrow">Who we are</p>
            <h2>{T.web_home_who_heading}</h2>
            {T.web_home_who_quote && <p className="gt-who-quote">{T.web_home_who_quote}</p>}
            {paragraphs(T.web_home_who_text).map((p, i) => (
              <p key={i} className="gt-who-text">{p}</p>
            ))}
            <Link href="/about" className="gt-row-link">More about GTCOP →</Link>
          </div>
          <div className="gt-mv">
            <div className="card gt-mv-card">
              <p className="eyebrow">Our mission</p>
              <p className="gt-mv-title">{T.web_home_mission_title}</p>
              <p className="gt-mv-text">{T.web_home_mission_text}</p>
            </div>
            <div className="card gt-mv-card">
              <p className="eyebrow">Our vision</p>
              <p className="gt-mv-title">{T.web_home_vision_title}</p>
              <p className="gt-mv-text">{T.web_home_vision_text}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why a community of practice, with the numbers underneath (Admin → Lists → Home numbers) */}
      <section id="why" className="hm-why">
        <div className="container gt-section">
          <p className="eyebrow">Why a community of practice</p>
          <h2>{T.web_home_why_heading}</h2>
          <p className="hm-why-text">{T.web_home_why_text}</p>
          {stats.length > 0 && (
            <div className="hm-stats-inner">
              {stats.map((s) => (
                <div key={s.id} className="hm-stat">
                  <strong>{s.number}</strong>
                  {s.text && <span>{s.text}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* H-03 What we do */}
      <section id="what" className="gt-what">
        <div className="container gt-section">
          <div className="gt-row-head">
            <div>
              <p className="gt-eyebrow-light">What we do</p>
              <h2>{T.web_home_what_heading}</h2>
            </div>
            <Link href="/about#how" className="gt-row-link">How GTCOP works →</Link>
          </div>
          <div className="gt-ways">
            {ways.map((w, i) => (
              <SmartLink key={w.id} href={w.link || "/about#how"} className="gt-way">
                <span className="gt-way-no">
                  {String(i + 1).padStart(2, "0")}{w.label ? ` / ${w.label}` : ""}
                </span>
                <strong>{w.title}</strong>
                {w.text && <span className="gt-way-text">{w.text}</span>}
              </SmartLink>
            ))}
          </div>
        </div>
      </section>

      {/* Country communities */}
      {communities.length > 0 && (
        <section id="communities" className="container gt-section">
          <div className="gt-row-head">
            <div>
              <p className="eyebrow">Country communities</p>
              <h2>{T.web_home_cc_heading}</h2>
            </div>
            <Link href="/communities" className="gt-row-link">See all country communities →</Link>
          </div>
          <div className="hm-cc">
            {communities.map((c) => (
              <Link key={c.slug} href={`/communities/${c.slug}`} className="card hm-cc-card">
                <span className="hm-cc-top">
                  <strong>{c.name}</strong>
                  <span className={statusClass(c.status)}>{statusText(c)}</span>
                </span>
                {c.summary && <span className="hm-cc-text">{c.summary}</span>}
                <span className="hm-more">Visit {c.name} →</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Regulatory mapping */}
      <section id="mapping" className="gt-what">
        <div className="container gt-section hm-reg">
          <div className="hm-reg-text">
            <p className="gt-eyebrow-light">Regulatory mapping</p>
            <h2>{T.web_home_reg_heading}</h2>
            <p>{T.web_home_reg_text}</p>
            <div className="gt-actions">
              <Link href="/assessment" className="btn gt-btn-white">Open the regulatory mapping</Link>
              <Link href="/maturity" className="btn gt-btn-white">View maturity results</Link>
            </div>
          </div>
          {topCountries.length > 0 && (
            <figure className="hm-chart">
              <figcaption>Documents collected per country (top {topCountries.length})</figcaption>
              <ul>
                {topCountries.map(([name, count]) => (
                  <li key={name}>
                    <span className="hm-chart-name">{name}</span>
                    <span className="hm-chart-bar" aria-hidden="true">
                      <span style={{ width: `${Math.round((count / most) * 100)}%` }} />
                    </span>
                    <strong>{count}</strong>
                  </li>
                ))}
              </ul>
            </figure>
          )}
        </div>
      </section>

      {/* Resources: the 4 newest */}
      {latest.length > 0 && (
        <section id="resources" className="hm-res-band">
          <div className="container gt-section">
            <div className="gt-row-head">
              <div>
                <p className="eyebrow">Resources</p>
                <h2>{T.web_home_latest_heading}</h2>
              </div>
              <Link href="/resources" className="gt-row-link">All resources →</Link>
            </div>
            <div className="hm-res">
              {latest.map((n) => (
                <Link key={n.id} href={`/resources/${n.id}`} className="card hm-res-card">
                  <span className="gi-tag hm-res-tag">
                    {KIND_LABEL[n.kind] ?? "News"}{dateOf(n) ? ` · ${dateOf(n).slice(0, 4)}` : ""}
                  </span>
                  <strong>{n.title}</strong>
                  <span className="hm-more">Read more →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Events + Get involved */}
      <section id="events" className="container gt-section hm-ev">
        <div className="hm-ev-list">
          <div className="gt-row-head">
            <div>
              <p className="eyebrow">Events and webinars</p>
              <h2>{showingPast && events.length > 0 ? "Most recent" : T.web_home_events_heading}</h2>
            </div>
            <Link href="/resources?show=events" className="gt-row-link">All events and webinars →</Link>
          </div>
          {events.length === 0 ? (
            <p className="muted">New community calls and events will be announced here.</p>
          ) : (
            events.map((e) => {
              const [y, m, d] = (e.event_date ?? "").split("-");
              return (
                <Link key={e.id} href={`/resources/${e.id}`} className="card gi-event hm-event">
                  <span className="gi-event-date" aria-hidden="true">
                    {showingPast ? (
                      <><strong>{y}</strong><span>Past</span></>
                    ) : (
                      <><strong>{Number(d)}</strong><span>{MONTH[Number(m) - 1]}</span><small>{y}</small></>
                    )}
                  </span>
                  <span className="gi-event-text">
                    <span className={`gi-tag gi-tag-${e.kind}`}>{KIND_LABEL[e.kind]}</span>
                    <strong>{e.title}</strong>
                    <span className="muted small">
                      {e.event_date && fmtDay(e.event_date)}
                      {[e.location, e.event_time].filter(Boolean).length > 0 && ` · ${[e.location, e.event_time].filter(Boolean).join(" · ")}`}
                    </span>
                  </span>
                </Link>
              );
            })
          )}
        </div>

        <div className="hm-join">
          <p className="gt-eyebrow-light">Get involved</p>
          <h2>{T.web_home_join_heading}</h2>
          <p>{T.web_home_join_text}</p>
          <div className="gt-actions">
            <Link href="/community#join" className="btn gt-btn-white">{T.web_home_join_button}</Link>
            <Link href="/community#ways" className="hm-join-link">Ways to take part →</Link>
          </div>
        </div>
      </section>

      {/* H-05 Partner network */}
      <section id="partners" className="gt-partners">
        <div className="container gt-section">
          <div className="gt-row-head">
            <div>
              <p className="eyebrow">Partner network</p>
              <h2>{T.web_home_partners_heading}</h2>
            </div>
            <Link href="/about#partners" className="gt-row-link">All partners →</Link>
          </div>
          <PartnerTiles partners={partners} />
          {also.length > 0 && (
            <p className="gt-partners-note">
              Also working with {also.map((o) => o.name).join(", ")}.
            </p>
          )}
          <p className="gt-partners-note">{T.web_home_partners_note}</p>
        </div>
      </section>

    </main>
  );
}