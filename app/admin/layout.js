import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminSidebar from "@/components/AdminSidebar";
import SignOutButton from "@/components/SignOutButton";
import InactivityTimer from "@/components/InactivityTimer";

export const metadata = { title: "Admin | GTCOP" };

export default async function AdminLayout({ children }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, is_active")
    .eq("id", user.id)
    .single();

  // Country contributors have their own area
  if (profile?.role === "contributor" && profile.is_active) redirect("/contributor");

  if (!profile || profile.role !== "admin" || !profile.is_active) {
    return (
      <main className="container auth-page">
        <div className="card auth-card">
          <h1>You don&apos;t have access</h1>
          <p className="muted">This area is for GTCOP admins. If you think this is a mistake, contact your administrator.</p>
          <SignOutButton />
        </div>
      </main>
    );
  }

  // Two-factor authentication: admins must enter the 6-digit code from their app.
  // aal1 = password only, aal2 = password + code.
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel !== "aal2") {
    // Already set up → ask for the code. Not set up yet → set it up first.
    redirect(aal?.nextLevel === "aal2" ? "/mfa/verify" : "/mfa/setup");
  }

  return (
    <div className="admin-shell">
      <InactivityTimer /> {/* A-01: sign out after 60 minutes of inactivity */}
      <AdminSidebar name={profile.full_name} />
      <main className="admin-main">{children}</main>
    </div>
  );
}