import Link from "next/link";

export const metadata = {
  title: "Community | GTCOP",
  description:
    "GTCOP is its members: country contributors, working groups and the people who join community calls to turn findings into better telehealth policy.",
};

// Text in [square brackets] is a placeholder: replace it once GTCOP sends the real details.
const WORKING_GROUPS = [
  { name: "[Working group name]", focus: "[Focus, e.g. data protection and cross-border data]" },
  { name: "[Working group name]", focus: "[Focus, e.g. licensing of providers for telehealth]" },
  { name: "[Working group name]", focus: "[Focus, e.g. community health workers and telehealth]" },
];

const NEXT_SESSION = {
  title: "[Session title]",
  when: "[Date] · [Time, WAT]",
  where: "Online · Open to members",
};

const STEPS = [
  { title: "Apply to join", text: "Tell us your country, organisation and role." },
  { title: "Get your account", text: "The secretariat reviews your application and sets up your contributor sign-in." },
  { title: "Share documents", text: "Upload documents for your country. The GTCOP team reviews them before they are published." },
];

export default function CommunityPage() {
  return (
    <main>
      {/* CM-01 Page header */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb"><Link href="/">Home</Link> / Community</p>
          <p className="gt-eyebrow-light">Community</p>
          <h1>The people who do the work</h1>
          <p className="gt-pagehead-intro">
            GTCOP is its members: country contributors, working groups and the people who join our community calls
            to turn findings into better policy.
          </p>
          <div className="gt-actions gt-pagehead-actions">
            <Link href="/contact#join" className="btn gt-btn-white">Become a contributor</Link>
            <a href="#calls" className="btn gt-btn-white">Community calls</a>
          </div>
        </div>
      </section>

      {/* Country contributors */}
      <section id="contributors" className="container gt-section gt-anchor">
        <div className="gt-who">
          <div className="gt-who-intro">
            <p className="eyebrow">Country contributors</p>
            <h2>Experts who keep each country current</h2>
            <p className="gt-who-text">
              Contributors gather their country&apos;s policies, guidelines and laws, check the assessment&apos;s
              findings and keep the country page up to date.
            </p>
            <p className="gt-who-text">
              Already a contributor? <Link href="/sign-in">Sign in to your account →</Link>
            </p>
          </div>
          <div className="gt-mv">
            <p className="gt-side-title">How contributing works</p>
            {STEPS.map((s, i) => (
              <div key={s.title} className="gt-numstep">
                <span className="gt-numstep-no" aria-hidden="true">{i + 1}</span>
                <span>
                  <strong>{s.title}</strong>
                  <span className="gt-numstep-text">{s.text}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Working groups */}
      <section id="groups" className="gt-partners gt-anchor">
        <div className="container gt-section">
          <p className="eyebrow">Working groups</p>
          <h2>Small groups, one question at a time</h2>
          <p className="gt-intro gt-intro-gap">
            Each group takes on one policy domain or question and reports back to the whole community.
          </p>
          <div className="gt-groups">
            {WORKING_GROUPS.map((g, i) => (
              <div key={i} className="card gt-group">
                <p className="gt-group-tag">Working group</p>
                <h3>{g.name}</h3>
                <p>{g.focus}</p>
                <Link href="/contact#join">Take part →</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community calls */}
      <section id="calls" className="container gt-section gt-anchor">
        <div className="gt-who">
          <div className="gt-who-intro">
            <p className="eyebrow">Community calls</p>
            <h2>Meet, share and discuss</h2>
            <p className="gt-who-text">
              Regular online sessions where countries present their progress, working groups share findings and
              members ask questions.
            </p>
            <Link href="/news" className="gt-row-link">All news and events →</Link>
          </div>
          <div className="gt-session">
            <p className="gt-eyebrow-light">Next session</p>
            <h3>{NEXT_SESSION.title}</h3>
            <p>{NEXT_SESSION.when} · {NEXT_SESSION.where}</p>
            <Link href="/contact#join" className="btn gt-btn-white">Register interest</Link>
          </div>
        </div>
      </section>
    </main>
  );
}