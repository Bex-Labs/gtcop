import { redirect } from "next/navigation";

// A country's documents and maturity profile now live in Regulatory mapping.
// This also catches clicks on the map and the maturity chart.
export default async function CountryRedirect({ params, searchParams }) {
  const { code } = await params;
  const query = new URLSearchParams(await searchParams).toString();
  redirect(`/assessment/countries/${code}${query ? `?${query}` : ""}`);
}