import Link from "next/link";
import PartnerTiles from "@/components/site/PartnerTiles";
import JoinBand from "@/components/site/JoinBand";

export const metadata = {
  title: "About | GTCOP",
  description:
    "Established in 2023, GTCOP brings governments, implementers, academia, technical experts, health professionals, technology partners, civil society and the private sector together to help telehealth scale within national health systems.",
};

// How GTCOP works: the same four ways as on the homepage
const WAYS = [
  { no: "01", key: "Connect", title: "Build national communities", text: "We bring ministries, regulators, implementers and partners into lasting country conversations, so telehealth is planned together rather than in silos." },
  { no: "02", key: "Share", title: "Make knowledge useful", text: "Our library gathers telehealth policies, guidelines, laws and practical tools from across the region, organised by country and topic." },
  { no: "03", key: "Advance", title: "Strengthen policy", text: "The Telehealth Policy Maturity Assessment reviews each country's policies on one common framework and shows where to strengthen next." },
  { no: "04", key: "Enable", title: "Grow capability", text: "Working groups, community calls and shared learning help health workers and policy teams build the skills telehealth needs." },
];

// Our journey, 2023–2026
const JOURNEY = [
  { label: "Phase 1 · 2023–2024", title: "Building the global network",
    text: "Connected global learning with local implementation and built a platform for sharing resources and evidence." },
  { label: "Phase 2 · 2024–2025", title: "Moving closer to countries",
    text: "Shifted to locally anchored coordination. Malawi and Tanzania launched national communities with their own workplans." },
  { label: "Phase 3 · 2025–2026", title: "Implementation and governance",
    text: "Supported regulatory mapping, national guidelines and hotlines, and initiated a national community in Mali." },
];

// What we have learned
const LESSONS = [
  { title: "Country ownership starts early",
    text: "Communities moved fastest where government and national institutions were engaged from the outset." },
  { title: "Trust takes time",
    text: "Strong communities rest on relationships, clear roles and coordination that institutions can sustain beyond a grant cycle." },
  { title: "Scale depends on the whole system",
    text: "Policy, financing, data, equity and workforce must be integrated into government systems and budgets." },
];

// Paste the impact report's link here (a web address or a PDF link).
// While it is empty, the "Read the impact report" button stays hidden.
const IMPACT_REPORT_URL = "/reports/GTCoP-Impact-Report-2023-2026.pdf";
// Who we serve
const SERVE = [
  { title: "Ministries of health", text: "Review your own framework against a common standard and see what peers have adopted." },
  { title: "Regulators", text: "Find licensing, data-protection and service-standard examples from other countries." },
  { title: "Implementers", text: "Understand the rules that apply before you plan or scale a service." },
  { title: "Researchers", text: "Compare countries domain by domain and use the documents behind each result." },
  { title: "Partners and funders", text: "See where support is needed and connect with country teams doing the work." },
];

// Other organisations GTCOP works with (to be confirmed with GTCOP)
const ALSO_WORKING_WITH = [
  "HELINA", "AeHIN", "PATH Digital Square", "Intelehealth", "Reach Digital Health", "UNICEF Tanzania", "SCIDaR",
  "MUHAS", "HIAM", "CERTES", "SOMIBS", "TechChange", "ZIMAM",
];

export default function AboutPage() {
  return (
    <main>
      {/* AB-01 Page header */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb"><Link href="/">Home</Link> / About</p>
          <p className="gt-eyebrow-light">About GTCOP</p>
          <h1>A community that helps telehealth scale.</h1>
          <p className="gt-pagehead-intro">
            Established in 2023, GTCOP brings together governments, implementers, academia, technical experts, health
            professionals, technology partners, civil society and the private sector to share experience, provide peer
            support and strengthen the conditions telehealth needs to scale within national health systems.
          </p>
        </div>
      </section>

      {/* Our story */}
      <section id="story" className="container gt-section">
        <div className="gt-story">
          <div className="gt-story-head">
            <p className="eyebrow">Who we are</p>
            <h2>A global community for country-led telehealth</h2>
          </div>
          <div className="gt-story-body">
            <p>
              The Global Telehealth Community of Practice (GTCOP) is a dynamic ecosystem where governments, private
              sector innovators, health care institutions, academia, donors and partners come together to share
              insights, spark ideas and drive change.
            </p>
            <p>
              Launched in November 2023, GTCOP connects national telehealth communities so they can exchange knowledge,
              support one another and develop the policies that make telehealth work, in line with WHO&apos;s Global
              Initiative on Digital Health.
            </p>
          </div>
        </div>

        {/* Mission and vision */}
        <div className="gt-mv gt-mv-row">
          <div className="card gt-mv-card">
            <p className="eyebrow">Our mission</p>
            <p className="gt-mv-title">Connect telehealth implementers around the globe to share success stories, foster community and shape the future of telehealth</p>
            <p className="gt-mv-text">Sharing what works, building national telehealth communities, and developing policies that raise the quality and accessibility of telehealth for everyone.</p>
          </div>
          <div className="card gt-mv-card">
            <p className="eyebrow">Our vision</p>
            <p className="gt-mv-title">A world where governments, health care providers, innovators and donors work seamlessly together to break down barriers in health care</p>
            <p className="gt-mv-text">So that high-quality, accessible telehealth services become the norm.</p>
          </div>
        </div>
      </section>

      {/* How GTCOP works */}
      <section id="how" className="gt-what">
        <div className="container gt-section">
          <div className="gt-row-head">
            <div>
              <p className="gt-eyebrow-light">How GTCOP works</p>
              <h2>Four connected ways we create progress</h2>
            </div>
          </div>
          <div className="gt-ways">
            {WAYS.map((w) => (
              <div key={w.no} className="gt-way gt-way-static">
                <span className="gt-way-no">{w.no} / {w.key}</span>
                <strong>{w.title}</strong>
                <span className="gt-way-text">{w.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our journey, 2023–2026 */}
      <section id="journey" className="gt-partners gt-anchor">
        <div className="container gt-section">
          <p className="eyebrow">Our journey</p>
          <h2>Our journey, 2023–2026</h2>
          <div className="gt-journey">
            {JOURNEY.map((p) => (
              <div key={p.label} className="gt-phase">
                <p className="gt-phase-label">{p.label}</p>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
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
            <h2>Contributing to primary health care and universal health coverage</h2>
            <p>
              GTCOP strengthens the wider ecosystem telehealth needs: policy and regulation, implementation learning,
              workforce capacity, country ownership and evidence. It supports the WHO Global Initiative on Digital Health.
            </p>
          </div>
          {IMPACT_REPORT_URL && (
            <a href={IMPACT_REPORT_URL} className="btn gt-btn-white" target="_blank" rel="noopener noreferrer">
              Read the impact report
            </a>
          )}
        </div>
      </section>

      {/* What we have learned */}
      <section id="lessons" className="container gt-section">
        <p className="eyebrow">Lessons</p>
        <h2>What we have learned</h2>
        <div className="gt-lessons">
          {LESSONS.map((l) => (
            <div key={l.title} className="card gt-lesson">
              <h3>{l.title}</h3>
              <p>{l.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Who we serve */}
      <section id="serve" className="container gt-section">
        <div className="gt-row-head">
          <div>
            <p className="eyebrow">Who we serve</p>
            <h2>Built for the people who shape telehealth</h2>
          </div>
        </div>
        <div className="gt-serve">
          {SERVE.map((s) => (
            <div key={s.title} className="card gt-serve-card">
              <h3>{s.title}</h3>
              <p>{s.text}</p>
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
              <h2>Progress is built in partnership</h2>
            </div>
          </div>
          <PartnerTiles />
          <h3 className="gt-also-title">Also working with</h3>
          <ul className="gt-also">
            {ALSO_WORKING_WITH.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
          <p className="gt-partners-note">
            Together with participating ministries of health and many technical partners across the region.
          </p>
        </div>
      </section>

      <JoinBand />
    </main>
  );
}