import Link from "next/link";
import NewsForm from "../NewsForm";

export const metadata = { title: "Add webinar, event or news | Admin" };

export default function NewNewsPage() {
  return (
    <>
      <p className="breadcrumbs"><Link href="/admin/news">Events, webinars &amp; news</Link> / Add</p>
      <h1>Add a webinar, event, news or blog post</h1>
      <NewsForm />
    </>
  );
}