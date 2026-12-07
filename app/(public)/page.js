import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { KIND_LABEL, isSession, dateOf, fmtDay } from "@/lib/resources";
import ConnectionDiagram from "@/components/site/ConnectionDiagram";
import ConnectionEmblem from "@/components/site/ConnectionEmblem";
import PartnerTiles from "@/components/site/PartnerTiles";
import JoinBand from "@/components/site/JoinBand";

// Homepage text. H-10 will move this into Admin → Site content so it can be edited there.
const TEXT = {
  label: "Global Telehealth Community of Practice",
  title: "Telehealth works better when implementers learn together.",
  intro:
    "Since 2023, GTCOP has grown from a global knowledge-sharing network into a platform for country-led telehealth: governments, implementers, researchers and funders learning together and building national communities of practice.",
  note: "Supporting the WHO Global Initiative on Digital Health",
};

// What we do: four ways GTCOP creates progress
const WAYS = [
  { no: "01", key: "Connect", title: "Build national communities", text: "Bring stakeholders into lasting country conversations.", href: "/communities" },
  { no: "02", key: "Share", title: "Make knowledge useful", text: "Reports, webinars and practical lessons in one place.", href: "/resources" },
  { no: "03", key: "Advance", title: "Strengthen policy", text: "Support quality, responsible telehealth frameworks.", href: "/assessment" },
  { no: "04", key: "Enable", title: "Grow capability", text: "Shared learning and training for health workers.", href: "/community" },
];

export default async function Home() {
  // Latest 3 published news posts and events (the row stays hidden when there are none)
  const supabase = await createClient();
  const { data: posts } = await supabase
    .from("news_events")
    .select("id, kind, title, summary, event_date, event_time, location, link_url, published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(3);
  const latest = posts ?? [];

  return (
    <main className="gt-home">
      {/* H-01 Hero */}
      <section className="gt-hero">
        <div className="container gt-hero-inner">
          <div className="gt-hero-text">
            <div className="gt-hero-label">
              <ConnectionEmblem />
              <p className="gt-eyebrow-light">{TEXT.label}</p>
            </div>
            <h1>{TEXT.title}</h1>
            <p className="gt-hero-intro">{TEXT.intro}</p>
            <div className="gt-actions">
              <Link href="/contact#join" className="btn btn-gold">Join the community</Link>
              <Link href="/resources" className="btn gt-btn-outline">Explore resources</Link>
            </div>
            <p className="gt-hero-note">{TEXT.note}</p>
          </div>
          <div className="gt-hero-picture">
            <ConnectionDiagram />
          </div>
        </div>
      </section>

      {/* H-02 Who we are */}
      <section id="who" className="container gt-section">
        <div className="gt-who">
          <div className="gt-who-intro">
            <p className="eyebrow">Who we are</p>
            <h2>A global community for country-led telehealth</h2>
            <p className="gt-who-quote">“Telehealth’s success depends on collective action.”</p>
            <p className="gt-who-text">
              The Global Telehealth Community of Practice (GTCOP) is a dynamic ecosystem where governments, private
              sector innovators, health care institutions, academia, donors and partners come together to share
              insights, spark ideas and drive change.
            </p>
            <p className="gt-who-text">
              Launched in November 2023, GTCOP connects national telehealth communities so they can exchange knowledge,
              support one another and develop the policies that make telehealth work, in line with WHO&apos;s Global
              Initiative on Digital Health.
            </p>
            <Link href="/about" className="gt-row-link">More about GTCOP →</Link>
          </div>
          <div className="gt-mv">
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
        </div>
      </section>

      {/* H-03 What we do */}
      <section id="what" className="gt-what">
        <div className="container gt-section">
          <div className="gt-row-head">
            <div>
              <p className="gt-eyebrow-light">What we do</p>
              <h2>Four connected ways we create progress</h2>
            </div>
            <Link href="/about#how" className="gt-row-link">How GTCOP works →</Link>
          </div>
          <div className="gt-ways">
            {WAYS.map((w) => (
              <Link key={w.no} href={w.href} className="gt-way">
                <span className="gt-way-no">{w.no} / {w.key}</span>
                <strong>{w.title}</strong>
                <span className="gt-way-text">{w.text}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* H-04 Latest from Resources: only shown when something is published */}
      {latest.length > 0 && (
        <section className="container gt-section">
          <div className="gt-row-head">
            <div>
              <p className="eyebrow">Latest from Resources</p>
              <h2>What&apos;s new</h2>
            </div>
            <Link href="/resources" className="gt-row-link">All resources →</Link>
          </div>
          <div className="gt-news-cards">
            {latest.map((n) => (
              <article key={n.id} className="card gt-news-card">
                <p className="gt-group-tag">{KIND_LABEL[n.kind] ?? "News"} · {fmtDay(dateOf(n))}</p>
                <h3>{n.title}</h3>
                {isSession(n.kind) && (n.event_time || n.location) && (
                  <p className="muted small">{[n.event_time, n.location].filter(Boolean).join(" · ")}</p>
                )}
                {n.summary && <p>{n.summary}</p>}
                <Link href={`/resources/${n.id}`}>{isSession(n.kind) ? "Details →" : "Read more →"}</Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* H-05 Partner network */}
      <section id="partners" className="gt-partners">
        <div className="container gt-section">
          <div className="gt-row-head">
            <div>
              <p className="eyebrow">Partner network</p>
              <h2>Progress is built in partnership</h2>
            </div>
            <Link href="/about#partners" className="gt-row-link">All partners →</Link>
          </div>
          <PartnerTiles />
          <p className="gt-partners-note">
            Together with participating ministries of health and many technical partners across the region.
          </p>
        </div>
      </section>

      {/* H-06 Join band (cream) */}
      <JoinBand />
    </main>
  );
}