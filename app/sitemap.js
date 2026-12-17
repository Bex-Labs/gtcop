import { createClient } from "@/lib/supabase/server";

// Creates www.gtcop.net/sitemap.xml
// A list of every public page, so Google can find them all.
// It is built fresh each time, so new resources and countries are added automatically.
const SITE = "https://www.gtcop.net";

// The main pages (the menus)
const MAIN_PAGES = [
  { path: "/", priority: 1 },
  { path: "/about", priority: 0.8 },
  { path: "/communities", priority: 0.8 },
  { path: "/assessment", priority: 0.8 },
  { path: "/assessment/about", priority: 0.6 },
  { path: "/assessment/countries", priority: 0.7 },
  { path: "/assessment/study-materials", priority: 0.5 },
  { path: "/maturity", priority: 0.7 },
  { path: "/resources", priority: 0.8 },
  { path: "/community", priority: 0.7 },
  { path: "/contact", priority: 0.5 },
];

export default async function sitemap() {
  const supabase = await createClient();

  // Only published or visible items, the same ones the public can see
  const [communities, resources, countries, documents, materials] = await Promise.all([
    supabase.from("country_communities").select("slug").eq("is_published", true),
    supabase.from("news_events").select("id").eq("status", "published"),
    supabase.from("countries").select("iso_code").eq("is_visible", true),
    supabase
      .from("documents")
      .select("id, countries!inner(is_visible)")
      .eq("status", "published")
      .eq("countries.is_visible", true),
    supabase.from("study_materials").select("id").eq("status", "published"),
  ]);

  const page = (path, priority = 0.5) => ({ url: `${SITE}${path}`, priority });

  return [
    ...MAIN_PAGES.map((p) => page(p.path, p.priority)),
    ...(communities.data ?? []).map((c) => page(`/communities/${c.slug}`, 0.7)),
    ...(resources.data ?? []).map((r) => page(`/resources/${r.id}`, 0.6)),
    ...(countries.data ?? []).filter((c) => c.iso_code).map((c) => page(`/assessment/countries/${c.iso_code.toLowerCase()}`, 0.6)),
    ...(documents.data ?? []).map((d) => page(`/documents/${d.id}`, 0.4)),
    ...(materials.data ?? []).map((m) => page(`/study-materials/${m.id}`, 0.4)),
  ];
}