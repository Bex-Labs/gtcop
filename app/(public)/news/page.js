import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "News & blog | GTCOP",
  description: "GTCOP news, assessment milestones and articles from the community.",
};

const TABS = [
  { key: "all", label: "All", kinds: ["news", "blog"] },
  { key: "news", label: "News", kinds: ["news"] },
  { key: "blog", label: "Blog", kinds: ["blog"] },
];
const KIND_LABEL = { news: "News", blog: "Blog" };

const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default async function NewsPage({ searchParams }) {
  const { show = "all" } = await searchParams;
  const tab = TABS.find((t) => t.key === show) ?? TABS[0];
  const supabase = await createClient();

  const { data } = await supabase
    .from("news_events")
    .select("id, kind, title, summary, body, link_url, published_at")
    .eq("status", "published")
    .in("kind", ["news", "blog"])
    .order("published_at", { ascending: false });

  const all = data ?? [];
  const items = all.filter((i) => tab.kinds.includes(i.kind));
  const count = (t) => all.filter((i) => t.kinds.includes(i.kind)).length;

  return (
    <main>
      {/* R-03 News & blog, in Resources */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb"><Link href="/">Home</Link> / Resources / News &amp; blog</p>
          <p className="gt-eyebrow-light">Resources</p>
          <h1>News &amp; blog</h1>
          <p className="gt-pagehead-intro">
            Assessment milestones, updates from GTCOP and articles from the community.
          </p>
          <nav className="gt-jumpnav gt-tabs" aria-label="Show">
            {TABS.map((t) => (
              <Link key={t.key} href={t.key === "all" ? "/news" : `/news?show=${t.key}`} scroll={false}
                className={t.key === tab.key ? "is-current" : undefined}
                aria-current={t.key === tab.key ? "true" : undefined}>
                {t.label} ({count(t)})
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <div className="container gt-section">
        {items.length === 0 ? (
          <p className="muted">Nothing here yet. Check back soon.</p>
        ) : (
          <div className="gt-news-cards">
            {items.map((n) => (
              <article key={n.id} className="card gt-news-card">
                <p className="gt-group-tag">{KIND_LABEL[n.kind]} · {fmtDate(n.published_at)}</p>
                <h2 className="gt-news-card-title">{n.title}</h2>
                {n.summary && <p>{n.summary}</p>}
                {n.body && (
                  <details className="gt-news-more">
                    <summary>Read the full post</summary>
                    {n.body.split(/\n\s*\n/).map((p, i) => <p key={i}>{p.trim()}</p>)}
                  </details>
                )}
                {n.link_url && (
                  <a href={n.link_url} target="_blank" rel="noopener noreferrer">Read more ↗</a>
                )}
              </article>
            ))}
          </div>
        )}

        <p className="gt-page-foot">
          Looking for webinars or community events? <Link href="/events">Go to Events &amp; Webinars →</Link>
        </p>
      </div>
    </main>
  );
}