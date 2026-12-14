import { redirect } from "next/navigation";
import { adminMfaStatus } from "@/lib/mfa";
import MfaVerifyForm from "./MfaVerifyForm";

export const metadata = { title: "Enter your code | GTCOP" };

export default async function MfaVerifyPage() {
  const status = await adminMfaStatus();
  if (status === "done") redirect("/admin");
  if (status === "setup") redirect("/mfa/setup"); // no app linked yet
  return <MfaVerifyForm />;
}