import Link from "next/link";
import DisplayTitle from "@/components/site/DisplayTitle";
import { createClient } from "@/lib/supabase/server";
import { KIND_LABEL, todayISO } from "@/lib/resources";
import ContactForm from "../contact/ContactForm";
import { getSettings, getList, getPageText } from "@/lib/site";

export const metadata = {
  title: "Get involved | GTCOP",
  description:
    "Join GTCOP as a country, a telehealth network, a funder or partner, or a country contributor. Working groups, community calls and events.",
};

// If no LinkedIn link is set in Admin → Site settings, the button opens a LinkedIn search for GTCOP
const LINKEDIN_FALLBACK =
  "https://www.linkedin.com/search/results/all/?keywords=Global%20Telehealth%20Community%20of%20Practice";

// "?as=country" in the address → the option chosen in "I would like to join as"
const JOIN_AS = {
  country: "Country or national institution",
  network: "Telehealth network or community",
  partner: "Funder or partner",
  contributor: "Country contributor",
  individual: "Individual practitioner",
};


const MONTH = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export default async function GetInvolvedPage({ searchParams }) {
  const { country = "", as = "" } = await searchParams;
  const supabase = await createClient();
  const today = todayISO();

  // From Admin: Website → Lists (working groups) and Site settings (LinkedIn link)
  // and the words from Admin → Pages → Get involved
  const [workingGroups, settings, ways, T] = await Promise.all([
    getList(supabase, "working_groups"),
    getSettings(supabase, ["web_linkedin_url"]),
    getList(supabase, "ways_to_take_part"),
    getPageText(supabase, "getinvolved"),
  ]);
  const steps = T.web_gi_contrib_steps.split("\n").map((l) => l.trim()).filter(Boolean);
  const linkedinUrl = settings.web_linkedin_url || LINKEDIN_FALLBACK;

  // Coming up: the next 3 published webinars/events. If there are none, show the most recent past one.
  const cols = "id, kind, title, event_date, event_time, location, summary";
  const { data: upcoming } = await supabase
    .from("news_events")
    .select(cols)
    .eq("status", "published")
    .in("kind", ["webinar", "event"])
    .gte("event_date", today)
    .order("event_date", { ascending: true })
    .limit(3);

  let events = upcoming ?? [];
  let showingPast = false;
  if (events.length === 0) {
    const { data: past } = await supabase
      .from("news_events")
      .select(cols)
      .eq("status", "published")
      .in("kind", ["webinar", "event"])
      .lt("event_date", today)
      .order("event_date", { ascending: false })
      .limit(1);
    events = past ?? [];
    showingPast = true;
  }

  return (
    <main>
      {/* Page header */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb"><Link href="/">Home</Link> / Get involved</p>
          <p className="gt-eyebrow-light">Get involved</p>
          <DisplayTitle text={T.web_gi_title} />
          <p className="gt-pagehead-intro">{T.web_gi_intro}</p>
          <div className="gt-actions gt-pagehead-actions">
            <a href="#join" className="btn gt-btn-white">Join the community</a>
            <Link href="/communities" className="btn gt-btn-white">See country communities</Link>
          </div>
        </div>
      </section>

      {/* Ways to take part */}
      <section id="ways" className="container gt-section gt-anchor">
        <p className="eyebrow">Ways to take part</p>
        <h2>{T.web_gi_ways_heading}</h2>
        <div className="gi-ways">
          {ways.map((w) => (
            <div key={w.id} className="card gi-way">
              <h3>{w.title}</h3>
              <p>{w.text}</p>
              <Link href={w.join_as ? `/community?as=${w.join_as}#join` : "/community#join"} scroll={false}>
                {w.link || "Join the community"} →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Working groups (Admin → Lists → Working groups). Hidden when the list is empty. */}
      {workingGroups.length > 0 && (
        <section id="groups" className="gt-partners gt-anchor">
          <div className="container gt-section">
            <p className="eyebrow">Working groups</p>
            <h2>{T.web_gi_groups_heading}</h2>
            <p className="gt-intro gt-intro-gap">{T.web_gi_groups_intro}</p>
            <div className="gt-groups">
              {workingGroups.map((g) => (
                <div key={g.id} className="card gt-group">
                  <p className="gt-group-tag">Working group</p>
                  <h3>{g.name}</h3>
                  {g.focus && <p>{g.focus}</p>}
                  <a href={g.link || "#join"}>Take part →</a>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Coming up: from Admin → Resources */}
      <section id="calls" className="container gt-section gt-anchor">
        <div className="gi-head">
          <div>
            <p className="eyebrow">{showingPast ? "Most recent" : "Coming up"}</p>
            <h2>{T.web_gi_calls_heading}</h2>
          </div>
          <Link href="/resources?show=events" className="gt-row-link">All events and webinars →</Link>
        </div>

        {events.length === 0 ? (
          <p className="muted">New community calls and events will be announced here.</p>
        ) : (
          <div className="gi-events">
            {events.map((e) => {
              const [y, m, d] = (e.event_date ?? "").split("-");
              return (
                <Link key={e.id} href={`/resources/${e.id}`} className="card gi-event">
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
                      {[e.location, e.event_time].filter(Boolean).join(" · ") || e.summary}
                    </span>
                    <span className="gi-event-more">{showingPast ? "Read the summary" : "Details and registration"} →</span>
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Join form */}
      <section id="join" className="gt-partners gt-anchor">
        <div className="container gt-section">
          <div className="gt-contact">
            <div className="gt-contact-main">
              <p className="eyebrow">Join GTCOP</p>
              <h2>{T.web_gi_join_heading}</h2>
              <p className="gt-intro gt-intro-gap">{T.web_gi_join_intro}</p>
              {/* key: if the page is opened again with a different ?as= or ?country=, the form starts fresh */}
              <ContactForm
                key={`${as}-${country}`}
                kind="join"
                defaultCountry={country}
                defaultJoinAs={JOIN_AS[as] ?? ""}
              />
            </div>

            <aside className="gt-contact-side">
              <div className="gi-side gi-side-dark">
                <h3>{T.web_gi_linkedin_heading}</h3>
                <p>{T.web_gi_linkedin_text}</p>
                <a href={linkedinUrl} className="btn gt-btn-white" target="_blank" rel="noopener noreferrer">
                  Open LinkedIn <span aria-hidden="true">→</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </div>

              <div id="contributors" className="card gi-side gi-side-gold gt-anchor">
                <h3>{T.web_gi_contrib_heading}</h3>
                <p>{T.web_gi_contrib_text}</p>
                {steps.length > 0 && (
                  <ol>
                    {steps.map((st) => <li key={st}>{st}</li>)}
                  </ol>
                )}
                <Link href="/assessment">See the regulatory mapping →</Link>
              </div>

              <div className="card gi-side">
                <h3>{T.web_gi_question_heading}</h3>
                <p>{T.web_gi_question_text}</p>
                <Link href="/contact">Contact us →</Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}