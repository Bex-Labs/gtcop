// Shared settings and helpers for the Resources pages
export { todayISO, fmtDay, MONTHS, isId } from "@/lib/events";

export const PUBLICATION_KINDS = ["report", "policy_brief", "fact_sheet", "research", "case_study", "presentation"];

export const KIND_LABEL = {
  report: "Report", policy_brief: "Policy brief", fact_sheet: "Fact sheet", research: "Research",
  case_study: "Case study", presentation: "Presentation",
  webinar: "Webinar", event: "Event", blog: "Blog", news: "News",
};

// The four choices at the top of Resources
export const SECTIONS = [
  { key: "publications", icon: "📄", label: "Reports & publications",
    desc: "Annual and impact reports, policy briefs, fact sheets, research and case studies", kinds: PUBLICATION_KINDS },
  { key: "webinars", icon: "🎥", label: "Webinars", desc: "Past webinars with summaries, reports and recordings", kinds: ["webinar"] },
  { key: "events", icon: "📅", label: "Events", desc: "Upcoming events, and past events with summaries", kinds: ["event"] },
  { key: "posts", icon: "✍️", label: "Blog & news", desc: "Articles, updates and stories from GTCOP", kinds: ["blog", "news"] },
];

export const sectionOf = (kind) => SECTIONS.find((s) => s.kinds.includes(kind));
export const isSession = (kind) => kind === "webinar" || kind === "event";

// The date used for sorting and the Year / Month filter
export const dateOf = (item) => item.event_date || (item.published_at || "").slice(0, 10);

export const formatSize = (b) => (!b ? "" : b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);

// Public web addresses for files kept in Supabase storage
export const pdfUrl = (supabase, path) =>
  path ? supabase.storage.from("event-reports").getPublicUrl(path).data.publicUrl : null;
export const imageUrl = (supabase, path) =>
  path ? supabase.storage.from("resource-images").getPublicUrl(path).data.publicUrl : null;