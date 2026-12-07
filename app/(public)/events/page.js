import { redirect } from "next/navigation";

// Events & Webinars now live in Resources. Old links forward there.
export default async function EventsRedirect({ searchParams }) {
  const { show, year, month } = await searchParams;
  const p = new URLSearchParams({ show: show === "webinars" ? "webinars" : "events" });
  if (year) p.set("year", year);
  if (month) p.set("month", month);
  redirect(`/resources?${p}`);
}