import Link from "next/link";
import DisplayTitle from "@/components/site/DisplayTitle";
import PartnerTiles from "@/components/site/PartnerTiles";
import JoinBand from "@/components/site/JoinBand";
import { createClient } from "@/lib/supabase/server";
import { getSettings, getPageText, getList, paragraphs } from "@/lib/site";

export const metadata = {
  title: "About | GTCOP",
  description:
    "Established in 2023, GTCOP brings governments, implementers, academia, technical experts, health professionals, technology partners, civil society and the private sector together to help telehealth scale within national health systems.",
};

// The words on this page come from Admin → Pages → About (and the Home tab for who we are,
// mission and vision). The cards come from Admin → Lists. Original wording is kept in lib/site.js.

// Old place for the impact report link. Admin → Site settings is used first; this only if that is empty.
const IMPACT_REPORT_URL = "";

export default async function AboutPage() {
  const supabase = await createClient();
  const [settings, H, A, ways, journey, lessons, serve, partners, also] = await Promise.all([
    getSettings(supabase, ["web_impact_report_url"]),
    getPageText(supabase, "home"),
    getPageText(supabase, "about"),
    getList(supabase, "how_gtcop_works"),
    getList(supabase, "journey"),
    getList(supabase, "lessons"),
    getList(supabase, "who_we_serve"),
    getList(supabase, "partners"),
    getList(supabase, "also_working_with"),
  ]);
  const impactReportUrl = settings.web_impact_report_url || IMPACT_REPORT_URL;

  return (
    <main>
      {/* AB-01 Page header */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb"><Link href="/">Home</Link> / About</p>
          <p className="gt-eyebrow-light">About GTCOP</p>
          <DisplayTitle text={A.web_about_title} />
          <p className="gt-pagehead-intro">{A.web_about_intro}</p>
        </div>
      </section>

      {/* Our story */}
      <section id="story" className="container gt-section">
        <div className="gt-story">
          <div className="gt-story-head">
            <p className="eyebrow">Who we are</p>
            <h2>{H.web_home_who_heading}</h2>
          </div>
          <div className="gt-story-body">
            {paragraphs(H.web_home_who_text).map((p, n) => (
              <p key={n}>{p}</p>
            ))}
          </div>
        </div>

        {/* Mission and vision */}
        <div className="gt-mv gt-mv-row">
          <div className="card gt-mv-card">
            <p className="eyebrow">Our mission</p>
            <p className="gt-mv-title">{H.web_home_mission_title}</p>
            <p className="gt-mv-text">{H.web_home_mission_text}</p>
          </div>
          <div className="card gt-mv-card">
            <p className="eyebrow">Our vision</p>
            <p className="gt-mv-title">{H.web_home_vision_title}</p>
            <p className="gt-mv-text">{H.web_home_vision_text}</p>
          </div>
        </div>
      </section>

      {/* How GTCOP works */}
      <section id="how" className="gt-what">
        <div className="container gt-section">
          <div className="gt-row-head">
            <div>
              <p className="gt-eyebrow-light">How GTCOP works</p>
              <h2>{A.web_about_how_heading}</h2>
            </div>
          </div>
          <div className="gt-ways">
            {ways.map((w, n) => (
              <div key={w.id} className="gt-way gt-way-static">
                <span className="gt-way-no">{String(n + 1).padStart(2, "0")}{w.label ? ` / ${w.label}` : ""}</span>
                <strong>{w.title}</strong>
                {w.text && <span className="gt-way-text">{w.text}</span>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our journey, 2023–2026 */}
      <section id="journey" className="gt-partners gt-anchor">
        <div className="container gt-section">
          <p className="eyebrow">Our journey</p>
          <h2>{A.web_about_journey_heading}</h2>
          <div className="gt-journey">
            {journey.map((p) => (
              <div key={p.id} className="gt-phase">
                {p.label && <p className="gt-phase-label">{p.label}</p>}
                <h3>{p.title}</h3>
                {p.text && <p>{p.text}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contributing to primary health care and universal health coverage */}
      <section id="contribution" className="gt-contrib">
        <div className="container gt-section gt-contrib-inner">
          <div className="gt-contrib-text">
            <p className="gt-eyebrow-light">Our contribution</p>
            <h2>{A.web_about_contrib_heading}</h2>
            <p>{A.web_about_contrib_text}</p>
          </div>
          {impactReportUrl && (
            <a href={impactReportUrl} className="btn gt-btn-white" target="_blank" rel="noopener noreferrer">
              {A.web_about_contrib_button}
            </a>
          )}
        </div>
      </section>

      {/* What we have learned */}
      <section id="lessons" className="container gt-section">
        <p className="eyebrow">Lessons</p>
        <h2>{A.web_about_lessons_heading}</h2>
        <div className="gt-lessons">
          {lessons.map((l) => (
            <div key={l.id} className="card gt-lesson">
              <h3>{l.title}</h3>
              {l.text && <p>{l.text}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* Who we serve */}
      <section id="serve" className="container gt-section">
        <div className="gt-row-head">
          <div>
            <p className="eyebrow">Who we serve</p>
            <h2>{A.web_about_serve_heading}</h2>
          </div>
        </div>
        <div className="gt-serve">
          {serve.map((s) => (
            <div key={s.id} className="card gt-serve-card">
              <h3>{s.title}</h3>
              {s.text && <p>{s.text}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* Partners */}
      <section id="partners" className="gt-partners">
        <div className="container gt-section">
          <div className="gt-row-head">
            <div>
              <p className="eyebrow">Partner network</p>
              <h2>{A.web_about_partners_heading}</h2>
            </div>
          </div>
          <PartnerTiles partners={partners} />
          {also.length > 0 && (
            <>
              <h3 className="gt-also-title">Also working with</h3>
              <ul className="gt-also">
                {also.map((o) => (
                  <li key={o.id}>{o.name}</li>
                ))}
              </ul>
            </>
          )}
          <p className="gt-partners-note">{A.web_about_partners_note}</p>
        </div>
      </section>

      <JoinBand />
    </main>
  );
}