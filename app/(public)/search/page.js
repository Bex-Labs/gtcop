import { redirect } from "next/navigation";

// Document search now lives in the Assessment section (keeps the search words and filters)
export default async function SearchRedirect({ searchParams }) {
  const params = new URLSearchParams(await searchParams).toString();
  redirect(params ? `/assessment/search?${params}` : "/assessment/search");
}