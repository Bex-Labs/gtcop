import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getContent } from "@/lib/content";
import PartnerTiles from "@/components/site/PartnerTiles";
import JoinBand from "@/components/site/JoinBand";

export const metadata = {
  title: "About | GTCOP",
  description:
    "GTCOP, the Global Telehealth Community of Practice, brings governments, health institutions, implementers, researchers and funders together to build connected telehealth ecosystems across Africa.",
};

// How GTCOP works: the same four ways as on the homepage
const WAYS = [
  { no: "01", key: "Connect", title: "Build national communities", text: "We bring ministries, regulators, implementers and partners into lasting country conversations, so telehealth is planned together rather than in silos." },
  { no: "02", key: "Share", title: "Make knowledge useful", text: "Our library gathers telehealth policies, guidelines, laws and practical tools from across the region, organised by country and topic." },
  { no: "03", key: "Advance", title: "Strengthen policy", text: "The Telehealth Policy Maturity Assessment reviews each country's policies on one common framework and shows where to strengthen next." },
  { no: "04", key: "Enable", title: "Grow capability", text: "Working groups, community calls and shared learning help health workers and policy teams build the skills telehealth needs." },
];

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
  "AeHIN", "PATH Digital Square", "Intelehealth", "Reach Digital Health", "UNICEF Tanzania", "SCIDaR",
  "MUHAS", "HIAM", "CERTES", "SOMIBS", "TechChange", "ZIMAM",
];

export default async function AboutPage() {
  // "Our story" text can be edited in Admin → Site content
  const supabase = await createClient();
  const { content } = await getContent(supabase);
  const story = (content.about_body || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <main>
      {/* AB-01 Page header */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb"><Link href="/">Home</Link> / About</p>
          <p className="gt-eyebrow-light">About GTCOP</p>
          <h1>One community, many connections</h1>
          <p className="gt-pagehead-intro">
            GTCOP, the Global Telehealth Community of Practice, brings together the people shaping telehealth
            across Africa, so that lessons from one country help the next.
          </p>
        </div>
      </section>

      {/* Our story */}
      <section id="story" className="container gt-section">
        <div className="gt-story">
          <div className="gt-story-head">
            <p className="eyebrow">Our story</p>
            <h2>{content.about_title || "Why GTCOP exists"}</h2>
          </div>
          <div className="gt-story-body">
            {story.length > 0 ? (
              story.map((p, i) => <p key={i}>{p}</p>)
            ) : (
              <>
                <p>
                  Telehealth can bring care closer to people, but only when the policies, guidelines and laws
                  around it are clear. Many countries are writing those rules at the same time, often without
                  seeing what their neighbours have already done.
                </p>
                <p>
                  GTCOP brings those countries and their partners together: to assess where each country stands,
                  to share the documents behind it, and to meet regularly to turn what we learn into better policy.
                </p>
              </>
            )}
          </div>
        </div>

        {/* Mission and vision */}
        <div className="gt-mv gt-mv-row">
          <div className="card gt-mv-card">
            <p className="eyebrow">Our mission</p>
            <p className="gt-mv-title">Help telehealth leaders learn and act together</p>
            <p className="gt-mv-text">Share useful evidence, tools and country learning.</p>
          </div>
          <div className="card gt-mv-card">
            <p className="eyebrow">Our vision</p>
            <p className="gt-mv-title">Connected systems where telehealth improves care</p>
            <p className="gt-mv-text">Stronger policy, partnerships and local capability.</p>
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