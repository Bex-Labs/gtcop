import { redirect } from "next/navigation";

// Old report pages forward to their new place in Resources
export default async function EventReportRedirect({ params }) {
  const { id } = await params;
  redirect(`/resources/${id}/report`);
}