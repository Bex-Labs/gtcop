import { redirect } from "next/navigation";

// Old webinar and event pages forward to their new place in Resources
export default async function EventRedirect({ params }) {
  const { id } = await params;
  redirect(`/resources/${id}`);
}