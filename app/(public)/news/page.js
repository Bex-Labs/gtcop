import { redirect } from "next/navigation";

// News & blog now live in Resources. Old links forward there.
export default async function NewsRedirect({ searchParams }) {
  const { show } = await searchParams;
  const type = show === "blog" || show === "news" ? `&type=${show}` : "";
  redirect(`/resources?show=posts${type}`);
}