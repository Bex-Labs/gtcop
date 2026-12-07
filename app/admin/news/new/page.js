import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import NewsForm from "../NewsForm";

export const metadata = { title: "Add to Resources | Admin" };

export default async function NewNewsPage() {
  const supabase = await createClient();
  const { data: countries } = await supabase.from("country_communities").select("slug, name").order("name");

  return (
    <>
      <p className="breadcrumbs"><Link href="/admin/news">Resources</Link> / Add</p>
      <h1>Add to Resources</h1>
      <NewsForm countries={countries ?? []} />
    </>
  );
}