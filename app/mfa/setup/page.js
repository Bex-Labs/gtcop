import { redirect } from "next/navigation";
import { adminMfaStatus } from "@/lib/mfa";
import MfaSetupForm from "./MfaSetupForm";

export const metadata = { title: "Set up two-factor authentication | GTCOP" };

export default async function MfaSetupPage() {
  const status = await adminMfaStatus();
  if (status === "done") redirect("/admin");
  if (status === "verify") redirect("/mfa/verify"); // already set up: just enter the code
  return <MfaSetupForm />;
}