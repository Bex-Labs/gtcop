import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ROUND1_ASSESSED, ROUND1_SHARED } from "@/lib/coverage";
import StatTile from "@/components/site/StatTile";
import ResultsCaution from "@/components/site/ResultsCaution";

export const metadata = {
  title: "Assessment | GTCOP",
  description:
    "The Telehealth Policy Maturity Assessment reviews each African country's telehealth policies, guidelines and laws across 11 policy domains on one common framework.",
};

const AU_MEMBER_STATES = 55;

// The one link to the full results. Until the full page is moved (step 2), it opens the maturity page.
const FULL_ASSESSMENT_URL = "/maturity";

const STEPS = [
  { title: "Gather the documents", text: "Policies, guidelines, laws and strategies are collected for each country and kept in the library." },
  { title: "Score the policy domains", text: "Each domain, from governance to data protection, is scored on the same framework." },
  { title: "Place on a five-level scale", text: "The scores give an overall level, from Nascent to Advanced, that can be compared over time." },
];

export default async function AssessmentPage() {
  const supabase = await createClient();

  const [{ data: countries }, { data: levels }, { data: assessments }, { data: areas }] = await Promise.all([
    supabase.from("countries").select("id").eq("is_visible", true),
    supabase.from("maturity_levels").select("level, name").order("level"),
    supabase
      .from("assessments")
      .select("country_id, overall_level, round_label")
      .eq("status", "published")
      .order("round_label", { ascending: false }),
    supabase.from("thematic_areas").select("domain_no"),
  ]);

  // Latest published result for each visible country
  const visibleIds = new Set((countries ?? []).map((c) => c.id));
  const latest = new Map();
  (assessments ?? []).forEach((a) => {
    if (visibleIds.has(a.country_id) && !latest.has(a.country_id)) latest.set(a.country_id, a);
  });

  // Figures
  const assessedCount = ROUND1_ASSESSED.length;
  const ongoingCount = ROUND1_SHARED.length;
  const domainCount = new Set((areas ?? []).map((a) => a.domain_no)).size || 11;
  const round = assessments?.[0]?.round_label || "2026";

  // Countries at each maturity level, highest level first
  const perLevel = (levels ?? [])
    .map((l) => ({ ...l, count: [...latest.values()].filter((a) => a.overall_level === l.level).length }))
    .reverse();
  const withCountries = perLevel.filter((l) => l.count > 0);
  const empty = perLevel.filter((l) => l.count === 0);
  const resultCount = withCountries.reduce((sum, l) => sum + l.count, 0);

  return (
    <main>
      {/* AS-01 Page header, with the one link to the full assessment */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb"><Link href="/">Home</Link> / Assessment</p>
          <p className="gt-eyebrow-light">Flagship programme</p>
          <h1>Telehealth Policy Maturity Assessment</h1>
          <p className="gt-pagehead-intro">
            One common framework for reviewing each country&apos;s telehealth policies, guidelines and laws across{" "}
            {domainCount} domains, so countries can see where they stand and learn from each other.
          </p>
          <div className="gt-actions gt-pagehead-actions">
            <Link href={FULL_ASSESSMENT_URL} className="btn gt-btn-white">
              View the full regulatory assessment →
            </Link>
          </div>
        </div>
      </section>

      {/* AS-02 At a glance */}
      <section className="container gt-section">
        <p className="eyebrow">At a glance</p>
        <h2>Where Africa stands today</h2>

        <div className="gt-stats">
          <StatTile value={`${assessedCount} / ${AU_MEMBER_STATES}`} label="African Union member states assessed" />
          <StatTile value={ongoingCount} label="assessments under way" />
          <StatTile value={domainCount} label="policy domains scored" />
          <StatTile value={round} label="assessment round" />
        </div>

        {resultCount > 0 && (
          <div className="gt-panel">
            <p className="gt-side-title">Where the {resultCount} assessed countries stand</p>
            <div className="gt-levelbar" aria-hidden="true">
              {withCountries.map((l) => (
                <span key={l.level} className={`gt-lvl gt-lvl-${l.level}`} style={{ flex: l.count }}>
                  {l.count >= 3 ? `${l.count} ${l.name}` : l.count}
                </span>
              ))}
            </div>
            <p className="gt-levelbar-key">
              {withCountries.map((l) => `${l.count} ${l.name}`).join(" · ")}
              {empty.length > 0 && (
                <> · No country is at {empty.map((l) => `Level ${l.level} (${l.name})`).join(" or ")} yet.</>
              )}
            </p>
            <ResultsCaution />
          </div>
        )}
      </section>

      {/* AS-03 How it works */}
      <section id="how" className="gt-partners">
        <div className="container gt-section">
          <p className="eyebrow">How it works</p>
          <h2>Three steps for every country</h2>
          <div className="gt-steps">
            {STEPS.map((s, i) => (
              <div key={s.title}>
                <p className="gt-step-no">Step {i + 1}</p>
                <strong>{s.title}</strong>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}