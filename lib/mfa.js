import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// For the two-factor pages: only signed-in, active admins can use them.
// Returns where this admin stands: "setup" (no app linked yet), "verify" (code needed) or "done".
export async function adminMfaStatus() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .single();
  if (profile?.role === "contributor" && profile.is_active) redirect("/contributor");
  if (!profile || profile.role !== "admin" || !profile.is_active) redirect("/admin");

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel === "aal2") return "done";
  return aal?.nextLevel === "aal2" ? "verify" : "setup";
}