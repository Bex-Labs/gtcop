import Header from "@/components/Header";
import AssessmentNav from "@/components/AssessmentNav";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";

export default async function PublicLayout({ children }) {
  const supabase = await createClient();

  // Who is signed in, and the published country communities (for the menu dropdown)
  const [{ data: { user } }, { data: countries }] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("country_communities")
      .select("slug, name, status")
      .eq("is_published", true)
      .order("sort_order")
      .order("name"),
  ]);

  return (
    <>
      <Header countries={countries ?? []} />
      {/* The white assessment menu: only shows on Regulatory mapping pages */}
      <AssessmentNav signedIn={!!user} />
      <div className="site-main">{children}</div>
      <Footer />
    </>
  );
}