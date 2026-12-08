import Header from "@/components/Header";
import AssessmentNav from "@/components/AssessmentNav";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import { getPageText } from "@/lib/site";

export default async function PublicLayout({ children }) {
  const supabase = await createClient();

  // Who is signed in, and the published country communities (for the menu dropdown)
  const [{ data: { user } }, { data: countries }, T] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("country_communities")
      .select("slug, name, status")
      .eq("is_published", true)
      .order("sort_order")
      .order("name"),
    getPageText(supabase, "site"), // top bar words (Admin → Pages → Footer & header)
  ]);

  return (
    <>
      <Header countries={countries ?? []} utility={{ left: T.web_site_utility_left, right: T.web_site_utility_right }} />
      {/* The white assessment menu: only shows on Regulatory mapping pages */}
      <AssessmentNav signedIn={!!user} />
      <div className="site-main">{children}</div>
      <Footer />
    </>
  );
}