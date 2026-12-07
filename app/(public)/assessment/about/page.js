import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getContent } from "@/lib/content";

export const metadata = {
  title: "About the assessment | GTCOP",
  description: "About the GTCOP telehealth regulatory assessment.",
};

// The original "About" page of the regulatory assessment (text editable in Admin → Site content)
export default async function AssessmentAboutPage() {
  const supabase = await createClient();
  const { content } = await getContent(supabase);

  return (
    <main className="container page">
      <p className="breadcrumbs"><Link href="/assessment">Home</Link> / About</p>
      <article className="card study-article">
        <p className="eyebrow">About</p>
        <h1>{content.about_title}</h1>
        <div className="study-body">{content.about_body}</div>
      </article>
    </main>
  );
}